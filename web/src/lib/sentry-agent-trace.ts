import * as Sentry from '@sentry/nextjs'

type AgentSpan = Parameters<Parameters<typeof Sentry.startSpan>[1]>[0]
type TraceMeta = {mode?: string; locale?: string; conversationId?: string; userMessage?: string}

export async function traceAgentRequest<T>(
  p: TraceMeta,
  fn: (span: AgentSpan) => Promise<T>,
): Promise<T> {
  return Sentry.withIsolationScope(async () => {
    const s = Sentry as unknown as {setConversationId?: (id: string) => void}
    if (p.conversationId && typeof s.setConversationId === 'function') {
      s.setConversationId(p.conversationId)
    }

    const inputMessages = p.userMessage
      ? JSON.stringify([{role: 'user', content: p.userMessage}])
      : undefined

    return Sentry.startSpan(
      {
        name: 'invoke_agent CarMechanic AI',
        op: 'gen_ai.invoke_agent',
        attributes: {
          'gen_ai.operation.name': 'invoke_agent',
          'gen_ai.agent.name': 'CarMechanic AI (AutoFix)',
          'gen_ai.system': 'groq',
          'gen_ai.request.model': 'openai/gpt-oss-120b',
          ...(p.conversationId ? {'gen_ai.conversation.id': p.conversationId} : {}),
          ...(inputMessages
            ? {
                'gen_ai.input.messages': inputMessages,
                'gen_ai.request.messages': inputMessages,
              }
            : {}),
          'agent.mode': p.mode ?? 'obd',
          'agent.locale': p.locale ?? 'en',
        },
      },
      fn,
    )
  })
}

export async function traceToolCall<T>(
  toolName: string,
  toolInput: unknown,
  runTool: (span: AgentSpan) => Promise<T>,
): Promise<T> {
  return Sentry.startSpan(
    {
      name: `execute_tool ${toolName}`,
      op: 'gen_ai.execute_tool',
      attributes: {
        'gen_ai.operation.name': 'execute_tool',
        'gen_ai.tool.name': toolName,
        'gen_ai.tool.input': JSON.stringify(toolInput).slice(0, 1500),
      },
    },
    async (span) => {
      try {
        const out = await runTool(span)
        span.setAttribute('gen_ai.tool.output', JSON.stringify(out).slice(0, 2000))

        if (
          out &&
          typeof out === 'object' &&
          'valid' in out &&
          (out as {valid?: boolean}).valid === false
        ) {
          const reason =
            'error' in out && typeof (out as {error?: unknown}).error === 'string'
              ? (out as {error: string}).error
              : 'tool_validation_failed'
          span.setAttribute('gen_ai.tool.error', true)
          span.setStatus({code: 2, message: reason})
          Sentry.captureException(new Error(`${toolName} failed: ${reason}`))
        }

        return out
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'tool_execution_error'
        span.setAttribute('gen_ai.tool.error', true)
        span.setStatus({code: 2, message: msg})
        Sentry.captureException(err)
        throw err
      }
    },
  )
}

export const traceSanityQuery = <T>(
  name: string,
  fn: (span: AgentSpan) => Promise<T>,
  meta: Record<string, unknown> = {},
) => traceToolCall(`sanity_${name}`, {query: name, dataset: 'production', ...meta}, fn)

export async function traceGroqStep<T>(
  modelName: string,
  messages: unknown,
  runStep: (span: AgentSpan) => Promise<T>,
): Promise<T> {
  const serialized = JSON.stringify(messages).slice(0, 4000)
  return Sentry.startSpan(
    {
      name: `chat ${modelName}`,
      op: 'gen_ai.chat',
      attributes: {
        'gen_ai.operation.name': 'chat',
        'gen_ai.system': 'groq',
        'gen_ai.provider.name': 'groq',
        'gen_ai.request.model': modelName,
        'gen_ai.input.messages': serialized,
        'gen_ai.request.messages': serialized,
      },
    },
    runStep,
  )
}