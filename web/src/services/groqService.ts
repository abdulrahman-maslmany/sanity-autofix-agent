import OpenAI from 'openai'
// استخدم المسار النسبي:
import { logger } from '../lib/logger'
import { sanityClient } from '../lib/sanity'

export interface DiagnosticRequest {
  userPrompt: string
  vehicleMake?: string
  vehicleModel?: string
  partsContext?: PartRecommendation[]
  troubleshootSteps?: string | null
}

export class GroqService {
  private client: OpenAI

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.GROQ_API_KEY || 'dummy-key-for-test',
      baseURL: 'https://api.groq.com/openai/v1',
    })
  }

  /**
   * بناء الـ System Prompt متضمناً سياق بيانات Sanity CMS
   */
  buildSystemPrompt(request: DiagnosticRequest): string {
    let prompt = `You are AutoFix AI, an expert automotive mechanic. Provide clear, accurate troubleshooting diagnostics.`

    if (request.vehicleMake && request.vehicleModel) {
      prompt += `\nTarget Vehicle: ${request.vehicleMake} ${request.vehicleModel}.`
    }

    if (request.troubleshootSteps) {
      prompt += `\nVerified Repair Guide:\n${request.troubleshootSteps}`
    }

    if (request.partsContext && request.partsContext.length > 0) {
      const partsList = request.partsContext
        .map((p) => `- ${p.name} (P/N: ${p.partNumber}${p.price ? `, ~$${p.price}` : ''})`)
        .join('\n')
      prompt += `\nRecommended OEM / Aftermarket Parts available:\n${partsList}`
    }

    return prompt
  }

  /**
   * استدعاء نموذج Groq للحصول على الرد التشخيصي
   */
  async generateDiagnosis(request: DiagnosticRequest): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(request)

    try {
      logger.info('Calling Groq LLM API for diagnosis')
      const completion = await this.client.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: request.userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 800,
      })

      return (
        completion.choices[0]?.message?.content ||
        'Unable to process diagnostic recommendation at this moment.'
      )
    } catch (error) {
      logger.error('Groq LLM completion failed', { error: String(error) })
      throw new Error('Automotive diagnostic service temporarily unavailable.')
    }
  }
}

export const groqService = new GroqService()
