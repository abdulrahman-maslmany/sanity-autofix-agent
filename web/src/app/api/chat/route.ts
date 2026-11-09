import {NextResponse} from 'next/server'
import {chatSchema} from '../../../lib/chatSchema'
import {logger} from '../../../lib/logger'
import {sanityClient} from '../../../lib/sanity'
import {buildFallbackReply} from '../../../lib/chatFallback'

export {chatSchema}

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

    const {message} = parseResult.data
    logger.info('Chat query received', {
      route: '/api/chat',
      length: message.length,
    })

    // 1. Fetch live catalog inventory context from Sanity Headless CMS
    let sanityContext = ''
    try {
      const parts = await sanityClient.fetch(
        `*[_type in ["part", "product"]][0...8]{
          title,
          name,
          partNumber,
          category,
          price,
          "compatibility": compatibility[]{ make, model, year }
        }`,
      )
      if (Array.isArray(parts) && parts.length > 0) {
        sanityContext = `\n[Live Sanity CMS Inventory Data]:\n${JSON.stringify(parts, null, 2)}`
      }
    } catch (sanityErr) {
      logger.error('Sanity inventory fetch fallback to local reasoning', sanityErr, {
        route: '/api/chat',
      })
    }

    // 2. Invoke Groq LPU API (Meta Llama 3) for real-time diagnostics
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
            model: 'llama-3.3-70b-versatile',
            messages: [
              {
                role: 'system',
                content: `You are AutoFix AI Knowledge Agent, an expert Master Automotive Diagnostic Technician and parts compatibility engine.
You are powered by Meta Llama 3 and integrated with Sanity Headless CMS.

Your Guidelines:
1. OBD-II Diagnostics: Accurately diagnose trouble codes (e.g., P0300 = Random/Multiple Cylinder Misfire). Clearly state affected system (Powertrain/Body/Chassis/Network), explain root causes (spark plugs, ignition coils, vacuum leaks, fuel injectors), and assess driveability severity.
2. Verified Parts Matching: Recommend exact OEM/Aftermarket part numbers (e.g. Denso Iridium SK16R11) and cross-reference vehicle compatibility (Make, Model, Year).
3. Estimation & Safety: Provide structured, actionable troubleshooting steps with realistic parts and labor estimates.
4. Output Format: Use clean, professional Markdown with clear headings and bullet points.

${sanityContext}`,
              },
              {
                role: 'user',
                content: message,
              },
            ],
            temperature: 0.3,
            max_tokens: 1024,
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

    // 3. Fallback deterministic diagnostic reasoning via decoupled module
    if (!reply) {
      reply = buildFallbackReply(message)
    }

    return NextResponse.json({
      reply,
      status: 'success',
    })
  } catch (error) {
    logger.error('Chat API unexpected failure', error, {route: '/api/chat'})
    return NextResponse.json({error: 'Internal server error'}, {status: 500})
  }
}
