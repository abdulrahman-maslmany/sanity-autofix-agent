import { NextResponse } from 'next/server'
import { z } from 'zod'
import { logger } from '../../../lib/logger'

// تصدير الـ Schema ليتم اختبارها رسمياً
export const chatSchema = z.object({
  message: z.string().min(1, 'Message is required and cannot be empty'),
  vehicle: z.object({
    make: z.string().optional(),
    model: z.string().optional(),
    year: z.number().optional()
  }).optional()
})

export async function POST(req: Request) {
  try {
    const json = await req.json()
    const parseResult = chatSchema.safeParse(json)

    if (!parseResult.success) {
      logger.error('Validation failed for chat message', parseResult.error, { route: '/api/chat' })
      return NextResponse.json(
        { error: 'Invalid payload', details: parseResult.error.format() },
        { status: 422 }
      )
    }

    const { message } = parseResult.data
    logger.info('Received valid chat request', { route: '/api/chat', messageLength: message.length })

    return NextResponse.json({
      reply: `AutoFix Assistant received your request: "${message}". Systems optimal.`,
      status: 'success'
    })
  } catch (error) {
    logger.error('Unhandled Chat API error', error, { route: '/api/chat' })
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
