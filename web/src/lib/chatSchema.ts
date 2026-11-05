import { z } from "zod";

export const chatSchema = z.object({
  message: z.string().min(1, "Message is required and cannot be empty"),
  vehicle: z
    .object({
      make: z.string().optional(),
      model: z.string().optional(),
      year: z.number().optional(),
    })
    .optional(),
});

export type ChatPayload = z.infer<typeof chatSchema>;
