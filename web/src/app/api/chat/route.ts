import * as Sentry from '@sentry/nextjs'
import {NextResponse} from 'next/server'
import {chatSchema} from '../../../lib/chatSchema'
import {logger} from '../../../lib/logger'
import {sanityClient} from '../../../lib/sanity'
import {buildFallbackReply} from '../../../lib/chatFallback'
import {ObdDiagnostics} from '../../../lib/obdDiagnostics.js'
import {VinDecoder} from '../../../lib/vinDecoder.js'
import {QuoteEngine} from '../../../lib/quoteEngine.js'
import {
  traceAgentRequest,
  traceSanityQuery,
  traceGroqStep,
  traceToolCall,
} from '../../../lib/sentry-agent-trace'

export {chatSchema}
export const maxDuration = 60

type VinCacheEntry = {
  decodedLocal: unknown
  decodedNhtsa: Record<string, string> | null
  expiresAt: number
}

type SanityPart = {
  partNumber?: string
  title?: string
  price?: number
  category?: string
  specifications?: unknown
  compatibleVehicles?: Array<{
    name?: string
    make?: string
    year?: number | string
    engineType?: string
  }>
}

type SanityGuide = {
  errorCode?: string
  symptoms?: string
  solution?: string
  relatedParts?: Array<{
    partNumber?: string
    title?: string
    category?: string
    specifications?: unknown
  }>
}

type SanityPayload = {
  parts?: SanityPart[]
  troubleshootingGuides?: SanityGuide[]
}

const vinCache = new Map<string, VinCacheEntry>()
const VIN_CACHE_TTL_MS = 10 * 60 * 1000

let sanityCache: {data: SanityPayload; expiresAt: number} | null = null
const SANITY_CACHE_TTL_MS = 5 * 60 * 1000

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'have', 'what', 'which', 'are',
  'you', 'can', 'help', 'tell', 'why', 'how', 'need', 'does', 'fit', 'fits',
  'compatible', 'please', 'check', 'error', 'code', 'car', 'vehicle', 'parts',
  'part', 'issue', 'problem', 'about', 'from', 'when', 'into', 'your',
])

const DOMAIN_HINT_REGEX =
  /\b(car|engine|oil|smoke|spark|plug|plugs|coil|coils|sensor|brake|toyota|honda|ford|nissan|hyundai|kia|camry|corolla|part|parts|price|quote|cost|vin|obd|dtc|code|misfire|leak|heat|coolant|battery|alternator|filter|gasket|piston|valve|exhaust|catalytic|rpm|check)\b|شمع|بوجيه|محرك|موتور|زيت|عربية|سيارة|سعر|قطع|كود|حساس|تفتفة|سخونة|فرامل|بطارية|ردياتير|شكمان/i

function extractSearchTerms(message: string, dtcMatches: string[]): string[] {
  const tokens = message
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
  return Array.from(new Set([...dtcMatches.map((c) => c.toLowerCase()), ...tokens])).slice(0, 6)
}

function filterRelevantSanity(
  data: SanityPayload,
  terms: string[],
  dtcs: string[],
): SanityPayload {
  const allParts = data.parts ?? []
  const allGuides = data.troubleshootingGuides ?? []

  const matchedGuides = allGuides
    .filter((g) => {
      const code = (g.errorCode || '').toUpperCase()
      if (dtcs.includes(code)) return true
      const hay = JSON.stringify(g).toLowerCase()
      return terms.some((t) => hay.includes(t))
    })
    .slice(0, 4)

  const relatedPartNumbers = new Set(
    matchedGuides.flatMap((g) =>
      (g.relatedParts ?? []).map((p) => (p.partNumber || '').toLowerCase()).filter(Boolean),
    ),
  )

  const matchedParts = allParts
    .filter((p) => {
      const pn = (p.partNumber || '').toLowerCase()
      if (pn && relatedPartNumbers.has(pn)) return true
      const hay = JSON.stringify(p).toLowerCase()
      return terms.some((t) => hay.includes(t))
    })
    .slice(0, 6)

  return {
    parts: matchedParts.length > 0 ? matchedParts : allParts.slice(0, 4),
    troubleshootingGuides: matchedGuides,
  }
}

export async function POST(req: Request) {
  try {
    const json = await req.json()
    const parseResult = chatSchema.safeParse(json)

    if (!parseResult.success) {
      logger.error('Chat validation error', parseResult.error, {
        route: '/api/chat',
      })
      return NextResponse.json(
        {error: 'Invalid payload', details: parseResult.error.format()},
        {status: 422},
      )
    }

    const {message, mode, conversationId} = parseResult.data
    const activeConversationId = conversationId || `conv-${Date.now()}`
    const locale = /[\u0600-\u06FF]/.test(message) ? 'ar' : 'en'

    logger.info('Chat query received', {
      route: '/api/chat',
      mode,
      length: message.length,
    })

    return await traceAgentRequest(
      {
        mode: mode ?? 'obd',
        locale,
        conversationId: activeConversationId,
        userMessage: message,
      },
      async (agentSpan) => {
        let toolContext = ''

        // 1. Pre-process domain tools based on message & mode
        const dtcMatches = message.match(/\b[PCBU][0-3][0-9A-F]{3}\b/gi) || []
        if (dtcMatches.length > 0) {
          const obdResults = await traceToolCall('obd_diagnostics', {codes: dtcMatches}, async () =>
            dtcMatches.map((code) => {
              try {
                return ObdDiagnostics.diagnoseCode(code.toUpperCase())
              } catch {
                return {code: code.toUpperCase(), note: 'Standard OBD-II code'}
              }
            }),
          )
          toolContext += `\n[OBD-II Engine Analysis]:\n${JSON.stringify(obdResults)}`
        }

        const vinMatch = message.match(/\b[A-HJ-NPR-Z0-9]{17}\b/i)
        if (vinMatch) {
          const vin = vinMatch[0].toUpperCase()
          await traceToolCall('vin_decoder', {vin}, async (toolSpan) => {
            if (!VinDecoder.isValid(vin)) {
              toolContext += `\n[VIN Validation Warning]: Provided 17-character code (${vin}) failed ISO 3779 check-digit validation.`
              return {
                valid: false,
                vin,
                error: 'ISO 3779 check-digit validation failed',
              }
            }

            const now = Date.now()
            const cached = vinCache.get(vin)
            if (cached && cached.expiresAt > now) {
              toolSpan.setAttribute('vin.cache_hit', true)
              toolContext += `\n[VIN Decoder Result]:\n${JSON.stringify({
                vin,
                localIso3779: cached.decodedLocal,
                nhtsaSpecs: cached.decodedNhtsa,
              })}`
              return {valid: true, vin, source: 'cache'}
            }

            toolSpan.setAttribute('vin.cache_hit', false)
            const decodedLocal = VinDecoder.decode(vin)
            let decodedNhtsa: Record<string, string> | null = null
            let nhtsaStatus = 'ok'

            try {
              const nhtsaRes = await fetch(
                `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/${vin}?format=json`,
                {signal: AbortSignal.timeout(4000)},
              )
              if (nhtsaRes.ok) {
                const nhtsaJson = (await nhtsaRes.json()) as {
                  Results?: Array<Record<string, string>>
                }
                const r = nhtsaJson?.Results?.[0]
                if (r) {
                  decodedNhtsa = {
                    Make: r.Make || '',
                    Model: r.Model || '',
                    ModelYear: r.ModelYear || '',
                    DisplacementL: r.DisplacementL || '',
                    EngineCylinders: r.EngineCylinders || '',
                    FuelTypePrimary: r.FuelTypePrimary || '',
                  }
                }
              } else {
                nhtsaStatus = `http_${nhtsaRes.status}`
                toolSpan.setAttribute('vin.nhtsa_fallback', true)
              }
            } catch (nhtsaErr) {
              nhtsaStatus = nhtsaErr instanceof Error ? nhtsaErr.name : 'nhtsa_error'
              toolSpan.setAttribute('vin.nhtsa_fallback', true)
            }

            vinCache.set(vin, {
              decodedLocal,
              decodedNhtsa,
              expiresAt: now + VIN_CACHE_TTL_MS,
            })

            toolContext += `\n[VIN Decoder Result]:\n${JSON.stringify({
              vin,
              localIso3779: decodedLocal,
              nhtsaSpecs: decodedNhtsa,
            })}`

            return {
              valid: true,
              vin,
              source: decodedNhtsa ? 'nhtsa+iso3779' : 'iso3779_fallback',
              nhtsaStatus,
            }
          })
        }

        // 2. Smart, cached & filtered Sanity CMS query (skip chitchat to eliminate wasted tokens)
        let sanityContext = ''
        const hasDomainIntent =
          mode === 'quoter' ||
          mode === 'vin' ||
          dtcMatches.length > 0 ||
          Boolean(vinMatch) ||
          DOMAIN_HINT_REGEX.test(message)
        const isChitchat = !hasDomainIntent && message.trim().length < 90

        if (isChitchat) {
          agentSpan.setAttribute('agent.sanity_skipped', true)
          agentSpan.setAttribute('agent.sanity_skip_reason', 'non_diagnostic_chitchat')
        } else {
          agentSpan.setAttribute('agent.sanity_skipped', false)
          const searchTerms = extractSearchTerms(message, dtcMatches)
          const upperDtcs = dtcMatches.map((c) => c.toUpperCase())

          try {
            const sanityData = await traceSanityQuery(
              'parts-and-troubleshooting-guides',
              async (sanitySpan) => {
                const now = Date.now()
                let rawCatalog: SanityPayload | null = null

                if (sanityCache && sanityCache.expiresAt > now) {
                  sanitySpan.setAttribute('sanity.cache_hit', true)
                  rawCatalog = sanityCache.data
                } else {
                  sanitySpan.setAttribute('sanity.cache_hit', false)
                  rawCatalog = (await sanityClient.fetch(
                    `{
                      "parts": *[_type == "part"][0...30]{
                        partNumber,
                        title,
                        price,
                        category,
                        specifications,
                        "compatibleVehicles": compatibleVehicles[]->{
                          name,
                          make,
                          year,
                          engineType
                        }
                      },
                      "troubleshootingGuides": *[_type == "troubleshoot"][0...20]{
                        errorCode,
                        symptoms,
                        solution,
                        "relatedParts": relatedParts[]->{
                          partNumber,
                          title,
                          category,
                          specifications
                        }
                      }
                    }`,
                  )) as SanityPayload
                  if (rawCatalog) {
                    sanityCache = {data: rawCatalog, expiresAt: now + SANITY_CACHE_TTL_MS}
                  }
                }

                if (!rawCatalog) return null

                const filtered = filterRelevantSanity(rawCatalog, searchTerms, upperDtcs)
                sanitySpan.setAttribute('sanity.raw_parts', rawCatalog.parts?.length ?? 0)
                sanitySpan.setAttribute('sanity.filtered_parts', filtered.parts?.length ?? 0)
                sanitySpan.setAttribute(
                  'sanity.filtered_guides',
                  filtered.troubleshootingGuides?.length ?? 0,
                )
                return filtered
              },
              {terms: searchTerms, dtcs: upperDtcs},
            )

            if (sanityData) {
              sanityContext = `\n[Live Sanity CMS Structured Data]:\n${JSON.stringify(sanityData)}`
              agentSpan.setAttribute('agent.sanity_bytes', sanityContext.length)
            }
          } catch (sanityErr) {
            logger.error('Sanity inventory fetch fallback to local reasoning', sanityErr, {
              route: '/api/chat',
            })
          }
        }

        // 3. Mode-specific prompt instructions
        let modeInstruction = ''
        if (mode === 'quoter') {
          modeInstruction = `
ACTIVE MODE: SHOP PDF QUOTER
- Generate a concise, customer-ready Repair Quotation in this exact order:
  1) Vehicle & Service Summary
  2) Parts Required table (Part Number from Sanity ONLY, exact Sanity Part Title, Qty matching cylinder count e.g. 4 for 4-cyl, Unit Price (use exact Sanity price field if present, otherwise label Est.), Line Total = Qty x Unit Price; NEVER label a single spark plug SKU as a "4-piece set" with Qty 1)
  3) Labor Estimate table (shop rate ${QuoteEngine.DEFAULT_HOURLY_LABOR_RATE}/hr)
  4) Cost Summary table (Parts Subtotal, Labor Subtotal, Subtotal, Sales Tax ${(QuoteEngine.DEFAULT_SALES_TAX_RATE * 100).toFixed(0)}%, and Estimated Grand Total)
  5) Brief Service Notes & Safety Warning at the bottom (do NOT put long OBD diagnostic tables before pricing).`
        } else if (mode === 'vin') {
          modeInstruction = `
ACTIVE MODE: DEEP VIN DECODER
- Start with a concise Vehicle Profile table extracted from [VIN Decoder Result] (VIN, Year, Make, Model, Engine, Region).
- Cross-reference the decoded vehicle against "compatibleVehicles" in [Live Sanity CMS Structured Data] and list ONLY verified matching parts.
- If the user did not provide a 17-character VIN yet, ask for one. If no error code or symptom is mentioned, focus only on Vehicle Profile and matching Sanity parts (omit unrelated compression or CO2 tests).`
        } else {
          modeInstruction = `
ACTIVE MODE: STANDARD OBD-II DIAGNOSTICS
- Keep introductory diagnostic tables concise so the full step-by-step troubleshooting procedure completes cleanly without truncation.
- List matching parts from [Live Sanity CMS Structured Data] with their exact specifications and compatibleVehicles.`
        }

        // 4. Invoke Groq API
        const groqApiKey = process.env.GROQ_API_KEY
        const groqModel = 'openai/gpt-oss-120b'
        let reply = ''

        if (groqApiKey) {
          try {
            reply = await traceGroqStep(
              groqModel,
              [{role: 'user', content: message}],
              async (llmSpan) => {
                const systemPrompt = isChitchat
                  ? `You are AutoFix AI Knowledge Agent, an automotive diagnostic assistant integrated with Sanity CMS.
Respond in ${locale === 'ar' ? 'natural Arabic' : 'natural English'} in 3-4 concise bullet points (under 80 words) explaining how you can help: OBD-II fault code diagnostics, 17-char VIN decoding, Sanity CMS compatible parts lookup, and repair cost quotes. Invite the user to share a fault code, VIN, or car issue.`
                  : `You are AutoFix AI Knowledge Agent, an expert Master Automotive Diagnostic Technician integrated with Sanity Headless CMS.

${modeInstruction}

DIAGNOSTIC, RELEVANCE & ACCURACY RULES:
${locale === 'ar' ? '1. Strict Arabic Language & Dictionary: Write 100% in natural Arabic (keep only alphanumeric OEM part numbers and OBD-II codes like P0300, DENSO-SK16R11). NEVER transliterate Arabic in Latin letters and NEVER repeat the same Arabic word inside parentheses. Use exact Arabic terms: Head Gasket = "حشية رأس المحرك", Cylinder Head = "رأس الأسطوانة", Torque Spec = "عزم الربط المحدد من الصانع", Valve Stem Seals = "أختام ساق الصمام / جلد الصبابات", Piston Rings = "حلقات المكبس", PCV Valve = "صمام تهوية علبة المرفق", Spark Plugs = "شمعات الإشعال", Ignition Coils = "ملفات الإشعال", Dipstick = "مقياس الزيت", Radiator = "الردياتير", Compression Test = "اختبار ضغط الأسطوانات", RPM = "دورة/دقيقة".' : '1. Strict English Language & Terminology: Write 100% of your response in natural English. NEVER insert Arabic words, Arabic script, or foreign terms anywhere in English sentences or tables. Always use standard English automotive terms: head gasket, cylinder head, manufacturer-specified torque, valve stem seals, piston rings, PCV valve, spark plugs, ignition coils, dipstick, radiator, compression test.'}
2. Mechanical Diagnostic Logic:
- Distinguish external surface oil leaks (under-hood smoke on hot surfaces) from internal combustion leaks exiting the tailpipe (coolant vs oil burning).
  - Place visual, fluid, OBD-II scan, and basic plug/coil inspection in Quick Initial Checks; ALWAYS place Compression Test (cranking ~150-300 RPM with ignition/fuel disabled, NEVER 0 or 1500-2000 RPM) and CO2 Combustion Leak Tester (used safely on depressurized coolant filler neck, NEVER block coolant outlets or open a hot pressurized cap) under Advanced Diagnostics.
  - Ignition & Spark Plugs: modern coil-on-plug engines (like Toyota A25A-FKS / 2ZR-FAE) use ignition coils, coil boots, and connectors (NEVER spark-plug wires). Fine-wire iridium plugs come pre-gapped: verify gap gently without prying on the center electrode, and tighten to manufacturer service-manual torque spec. Test coils via resistance/continuity, spark output, or scan-tool misfire data (NEVER claim coils click on key-on). On severe/flashing-CEL misfires, run the cranking compression test before installing new plugs.
  - Clogged PCV valve increases crankcase pressure and forces oil into intake/seals (NEVER coolant).
  - OBD-II exact codes: P0300 = Random/Multiple Cylinder Misfire (avoid driving if CEL is flashing or engine runs roughly to protect the catalytic converter; mild steady-CEL misfires should only be driven cautiously to a nearby shop), P0115-P0118 = Engine Coolant Temp Circuit, P0141 = O2 Sensor Heater Circuit.
3. Sanity CMS & Anti-Hallucination:
- ONLY list partNumbers, specs, and compatibility from [Live Sanity CMS Structured Data] (never invent OEM numbers).
  - If NO Sanity parts match the issue, DO NOT render an empty table; state clearly in one concise note and list needed categories separately.
4. Structure & Clean Markdown:
- Structure: Quick Initial Checks (3-5 steps) -> Advanced Diagnostics (2-3 steps) -> Recommended Actions & Safety Warning (never open hot radiator cap or work on hot/moving parts; use proper PPE and manufacturer-specified torque on cylinder head bolts).
  - NEVER use <br> or raw HTML (separate table items with "/" or ","). NEVER put stray ** inside table headers or parentheses. NEVER echo internal prompt labels.

${toolContext}
${sanityContext}`

                const groqResponse = await fetch(
                  'https://api.groq.com/openai/v1/chat/completions',
                  {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      Authorization: `Bearer ${groqApiKey}`,
                    },
                    body: JSON.stringify({
                      model: groqModel,
                      messages: [
                        {
                          role: 'system',
                          content: systemPrompt,
                        },
                        {
                          role: 'user',
                          content: message,
                        },
                      ],
                      temperature: 0.2,
                      max_tokens: 4096,
                    }),
                  },
                )

                if (!groqResponse.ok) {
                  const errorDetails = await groqResponse.text()
                  const err = new Error(
                    `Groq HTTP ${groqResponse.status}: ${errorDetails.slice(0, 300)}`,
                  )
                  llmSpan.setStatus({code: 2, message: `groq_http_${groqResponse.status}`})
                  llmSpan.setAttribute('error.type', `http_${groqResponse.status}`)
                  Sentry.captureException(err)
                  logger.error('Groq API error response', err, {
                    status: groqResponse.status,
                  })
                  return ''
                }

                const groqData = (await groqResponse.json()) as {
                  model?: string
                  choices?: Array<{message?: {content?: string}; finish_reason?: string}>
                  usage?: {prompt_tokens?: number; completion_tokens?: number; total_tokens?: number}
                }

                const text = groqData.choices?.[0]?.message?.content?.trim() || ''
                const inTok = groqData.usage?.prompt_tokens ?? 0
                const outTok = groqData.usage?.completion_tokens ?? 0
                const totTok = groqData.usage?.total_tokens ?? inTok + outTok
                const finishReason = groqData.choices?.[0]?.finish_reason || 'stop'
                const outputMessages = JSON.stringify([{role: 'assistant', content: text}])

                llmSpan.setAttribute('gen_ai.response.model', groqData.model || groqModel)
                llmSpan.setAttribute('gen_ai.usage.input_tokens', inTok)
                llmSpan.setAttribute('gen_ai.usage.output_tokens', outTok)
                llmSpan.setAttribute('gen_ai.usage.total_tokens', totTok)
                llmSpan.setAttribute('gen_ai.response.finish_reasons', JSON.stringify([finishReason]))
                llmSpan.setAttribute('gen_ai.output.messages', outputMessages)
                llmSpan.setAttribute('gen_ai.response.text', JSON.stringify([text]))

                agentSpan.setAttribute('gen_ai.usage.input_tokens', inTok)
                agentSpan.setAttribute('gen_ai.usage.output_tokens', outTok)
                agentSpan.setAttribute('gen_ai.usage.total_tokens', totTok)
                agentSpan.setAttribute('gen_ai.output.messages', outputMessages)
                agentSpan.setAttribute('gen_ai.response.text', JSON.stringify([text]))
                return text
              },
            )
          } catch (aiError) {
            logger.error('Groq LPU call failure', aiError, {route: '/api/chat'})
          }
        }

        // 5. Fallback deterministic diagnostic reasoning via decoupled module
        if (!reply) {
          agentSpan.setAttribute('agent.used_fallback', true)
          reply = buildFallbackReply(message)
        }

        return NextResponse.json({
          reply,
          mode,
          conversationId: activeConversationId,
          status: 'success',
        })
      },
    )
  } catch (error) {
    logger.error('Chat API unexpected failure', error, {route: '/api/chat'})
    return NextResponse.json({error: 'Internal server error'}, {status: 500})
  }
}