import * as Sentry from "@sentry/nextjs";

export async function traceAgentRequest<T>(
  params: {
    mode?: string;
    locale?: string;
    projectId?: string;
    dataset?: string;
  },
  handler: () => Promise<T>
): Promise<T> {
  return Sentry.startSpan(
    {
      name: "autofix.agent.request",
      op: "ai.agent",
      attributes: {
        "agent.mode": params.mode ?? "default",
        "agent.locale": params.locale ?? "auto",
        "sanity.project_id": params.projectId ?? "tftsdpi3",
        "sanity.dataset": params.dataset ?? "production",
      },
    },
    handler
  );
}

export async function traceSanityQuery<T>(
  queryName: string,
  runQuery: () => Promise<T>
): Promise<T> {
  return Sentry.startSpan(
    {
      name: `sanity.query:${queryName}`,
      op: "db.query",
      attributes: {
        "sanity.project_id": "tftsdpi3",
        "sanity.dataset": "production",
        "sanity.query.name": queryName,
      },
    },
    runQuery
  );
}

export async function traceGroqStep<T>(
  modelName: string,
  runStep: () => Promise<T>
): Promise<T> {
  return Sentry.startSpan(
    {
      name: `groq.inference:${modelName}`,
      op: "gen_ai.request",
      attributes: {
        "gen_ai.system": "groq",
        "gen_ai.request.model": modelName,
      },
    },
    runStep
  );
}