export interface LogContext {
  route?: string;
  timestamp?: string;
  [key: string]: unknown;
}

export const logger = {
  info: (message: string, context?: LogContext) => {
    console.log(
      JSON.stringify({
        level: "INFO",
        message,
        timestamp: new Date().toISOString(),
        ...context,
      }),
    );
  },
  error: (message: string, error?: unknown, context?: LogContext) => {
    console.error(
      JSON.stringify({
        level: "ERROR",
        message,
        error: error instanceof Error ? error.message : String(error),
        timestamp: new Date().toISOString(),
        ...context,
      }),
    );
  },
};
