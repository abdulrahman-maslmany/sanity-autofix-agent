import * as Sentry from '@sentry/nextjs'

type AgentSpan = Parameters<Parameters<typeof Sentry.startSpan>[1]>[0]
type TraceMeta = {mode?: string; locale?: string; conversationId?: string; userMessage?: string}

export async function traceAgentRequest<T>(
  p: TraceMeta,
  fn: (span: AgentSpan) => Promise<T>,
): Promise<T> {
  return Sentry.withIsolationScope(async () => {
    const s = Sentry as unknown as {setConversationId?: (id: string) => void}
    if (p.conversationId && typeof s.setConversationId === 'function')
      s.setConversationId(p.conversationId)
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
          ...(p.userMessage
            ? {'gen_ai.request.messages': JSON.stringify([{role: 'user', content: p.userMessage}])}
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
  runTool: () => Promise<T>,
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
      const out = await runTool()
      span.setAttribute('gen_ai.tool.output', JSON.stringify(out).slice(0, 2000))
      return out
    },
  )
}

export const traceSanityQuery = <T>(name: string, fn: () => Promise<T>) =>
  traceToolCall(`sanity_${name}`, {query: name, dataset: 'production'}, fn)

export async function traceGroqStep<T>(
  modelName: string,
  messages: unknown,
  runStep: (span: AgentSpan) => Promise<T>,
): Promise<T> {
  return Sentry.startSpan(
    {
      name: `chat ${modelName}`,
      op: 'gen_ai.chat',
      attributes: {
        'gen_ai.operation.name': 'chat',
        'gen_ai.system': 'groq',
        'gen_ai.provider.name': 'groq',
        'gen_ai.request.model': modelName,
        'gen_ai.request.messages': JSON.stringify(messages).slice(0, 4000),
      },
    },
    runStep,
  )
}
