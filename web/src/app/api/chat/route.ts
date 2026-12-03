import {NextResponse} from 'next/server'
import {chatSchema} from '../../../lib/chatSchema'
import {logger} from '../../../lib/logger'
import {sanityClient} from '../../../lib/sanity'
import {buildFallbackReply} from '../../../lib/chatFallback'
import {ObdDiagnostics} from '../../../lib/obdDiagnostics.js'
import {VinDecoder} from '../../../lib/vinDecoder.js'
import {QuoteEngine} from '../../../lib/quoteEngine.js'

export {chatSchema}
export const maxDuration = 60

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

    const {message, mode} = parseResult.data
    logger.info('Chat query received', {
      route: '/api/chat',
      mode,
      length: message.length,
    })

    // 1. Pre-process domain tools based on message & mode
    let toolContext = ''

    // Detect OBD-II codes (e.g. P0300)
    const dtcMatches = message.match(/\b[PCBU][0-3][0-9A-F]{3}\b/gi) || []
    if (dtcMatches.length > 0) {
      const obdResults = dtcMatches.map((code) => {
        try {
          return ObdDiagnostics.diagnoseCode(code.toUpperCase())
        } catch {
          return {code: code.toUpperCase(), note: 'Standard OBD-II code'}
        }
      })
      toolContext += `\n[OBD-II Engine Analysis]:\n${JSON.stringify(obdResults, null, 2)}`
    }

    // Detect 17-char VIN when in VIN mode or when a VIN is provided
    const vinMatch = message.match(/\b[A-HJ-NPR-Z0-9]{17}\b/i)
    if (vinMatch) {
      const vin = vinMatch[0].toUpperCase()
      try {
        if (VinDecoder.isValid(vin)) {
          const decodedLocal = VinDecoder.decode(vin)
          let decodedNhtsa: Record<string, string> | null = null

          try {
            const nhtsaRes = await fetch(
              `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/${vin}?format=json`,
              {signal: AbortSignal.timeout(4000)},
            )
            if (nhtsaRes.ok) {
              const nhtsaJson = await nhtsaRes.json()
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
            }
          } catch {
            // Gracefully fall back to local ISO 3779 VinDecoder
          }

          toolContext += `\n[VIN Decoder Result]:\n${JSON.stringify(
            {vin, localIso3779: decodedLocal, nhtsaSpecs: decodedNhtsa},
            null,
            2,
          )}`
        } else {
          toolContext += `\n[VIN Validation Warning]: Provided 17-character code (${vin}) failed ISO 3779 check-digit validation.`
        }
      } catch {
        // Ignore VIN decode failures
      }
    }

    // 2. Fetch live structured inventory & troubleshooting guides from Sanity CMS
    let sanityContext = ''
    try {
      const sanityData = await sanityClient.fetch(
        `{
          "parts": *[_type == "part"][0...30]{
            partNumber,
            title,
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
      )

      if (sanityData) {
        sanityContext = `\n[Live Sanity CMS Structured Data]:\n${JSON.stringify(sanityData, null, 2)}`
      }
    } catch (sanityErr) {
      logger.error('Sanity inventory fetch fallback to local reasoning', sanityErr, {
        route: '/api/chat',
      })
    }

    // 3. Mode-specific prompt instructions
    let modeInstruction = ''
    if (mode === 'quoter') {
      modeInstruction = `
ACTIVE MODE: SHOP PDF QUOTER
- Generate a clean, ready-to-print Repair Quotation / Estimate.
- Include a structured Markdown table of Parts (Part Number from Sanity ONLY, Part Title, Qty, Est. Unit Price, Line Total).
- Include Labor Estimate using shop rate $${QuoteEngine.DEFAULT_HOURLY_LABOR_RATE}/hr and Sales Tax ${(QuoteEngine.DEFAULT_SALES_TAX_RATE * 100).toFixed(0)}%.
- Show clear Subtotal, Labor, Tax, and Estimated Grand Total at the bottom.`
    } else if (mode === 'vin') {
      modeInstruction = `
ACTIVE MODE: DEEP VIN DECODER
- Start with a concise Vehicle Profile table extracted from [VIN Decoder Result] (VIN, Year, Make, Model, Engine, Region).
- Cross-reference the decoded vehicle against "compatibleVehicles" in [Live Sanity CMS Structured Data] and list ONLY verified matching parts.
- If the user did not provide a 17-character VIN yet, politely ask them to enter a valid 17-character VIN.`
    } else {
      modeInstruction = `
ACTIVE MODE: STANDARD OBD-II DIAGNOSTICS
- Keep introductory diagnostic tables concise so the full step-by-step troubleshooting procedure completes cleanly without truncation.
- List matching parts from [Live Sanity CMS Structured Data] with their exact specifications and compatibleVehicles.`
    }

    // 4. Invoke Groq API
    const groqApiKey = process.env.GROQ_API_KEY
    let reply = ''

    if (groqApiKey) {
      try {
        const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${groqApiKey}`,
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages: [
              {
                role: 'system',
                content: `You are AutoFix AI Knowledge Agent, an expert Master Automotive Diagnostic Technician integrated with Sanity Headless CMS.

${modeInstruction}

DIAGNOSTIC, RELEVANCE & ACCURACY RULES:
1. Language & Arabic Dictionary: Reply in natural, grammatically accurate prose (e.g. feminine agreement for "المركبة" -> "إن كانت المركبة مزودة"). NEVER transliterate Arabic words in Latin letters. Inside parentheses, put ONLY the concise English term (e.g. (Compression Test) or (Dipstick)) - NEVER repeat the same Arabic word inside parentheses. Use exact Arabic terms: Head Gasket = "حشية رأس المحرك", Cracked Cylinder Head = "تشقق رأس الأسطوانة", Valve Stem Seals = "جلد الصبابات / أختام ساق الصمام", Piston Rings = "حلقات المكبس", White Smoke = "دخان أبيض", Dipstick = "مقياس الزيت", Oil Filler Cap = "غطاء تعبئة الزيت", Radiator = "الردياتير", Air Bubbles = "فقاعات هوائية", Compression Test = "اختبار ضغط الأسطوانات", RPM = "دورة/دقيقة", Turbo Seals = "أختام التوربو".
2. Mechanical & Safety Accuracy:
   - Distinguish smoke from EXTERNAL oil leaks burning on hot engine/exhaust surfaces (under-hood smoke) vs INTERNAL combustion leaks exiting the tailpipe (white sweet smoke = coolant; bluish-gray smoke = oil burning).
   - A clogged PCV valve builds crankcase pressure, forcing ENGINE OIL (NEVER coolant) past seals/gaskets or into the intake.
   - Safety: NEVER open a hot radiator/coolant cap; stop engine and disable ignition/fuel before Compression Test (cranking only, NEVER 1500-2000 RPM). CO2 Block Test checks coolant/radiator vapor, NEVER oil. Head Gasket repair is permanent, NEVER temporary.
3. OBD-II accuracy: P0115-P0118 = Coolant Temp Sensor, P0141 = O2 Sensor Heater Bank 1 Sensor 2, P0300 = Random/Multiple Cylinder Misfire.
4. Structure & Sanity Grounding:
   - ONLY draw the Sanity Parts table if >=1 relevant part exists in [Live Sanity CMS Structured Data] (copy partNumber/specs verbatim; never invent OEM numbers). If none match, DO NOT draw an empty table; add a brief 1-line note at the end instead.
   - Show Quick Initial Checks first, then Advanced Checks (no count ranges in headings).
5. Formatting & Confidentiality: Pure GFM Markdown ONLY. NEVER use <br> or HTML tags. NEVER put ** bold markers inside headings (#..####) or around mixed Arabic/English parentheses. NEVER echo internal labels ("ACTIVE MODE", "STRICT DATA ACCURACY", "ANTI-HALLUCINATION").

${toolContext}
${sanityContext}`,
              },
              {
                role: 'user',
                content: message,
              },
            ],
            temperature: 0.2,
            max_tokens: 4096,
          }),
        })

        if (groqResponse.ok) {
          const groqData = await groqResponse.json()
          reply = groqData.choices?.[0]?.message?.content?.trim() || ''
        } else {
          const errorDetails = await groqResponse.text()
          logger.error('Groq API error response', new Error(errorDetails), {
            status: groqResponse.status,
          })
        }
      } catch (aiError) {
        logger.error('Groq LPU call failure', aiError, {route: '/api/chat'})
      }
    }

    // 5. Fallback deterministic diagnostic reasoning via decoupled module
    if (!reply) {
      reply = buildFallbackReply(message)
    }

    return NextResponse.json({
      reply,
      mode,
      status: 'success',
    })
  } catch (error) {
    logger.error('Chat API unexpected failure', error, {route: '/api/chat'})
    return NextResponse.json({error: 'Internal server error'}, {status: 500})
  }
}