import {z} from 'zod'

export const chatSchema = z.object({
  message: z.string().min(1, 'Message is required and cannot be empty'),
  mode: z.enum(['obd', 'quoter', 'vin']).optional().default('obd'),
  conversationId: z.string().optional(),
  vehicle: z
    .object({
      make: z.string().optional(),
      model: z.string().optional(),
      year: z.number().optional(),
    })
    .optional(),
})

export type ChatPayload = z.infer<typeof chatSchema>
