/**
 * Lightweight Structured Logger
 * Emits JSON structured logs in production (similar to Pino/Winston).
 * Useful for easy ingestion into Datadog, ELK, or CloudWatch.
 */

const isDev = process.env.NODE_ENV === "development";

function formatLog(level: string, message: string, data?: any) {
  const payload = {
    level,
    time: new Date().toISOString(),
    msg: message,
    ...(data && typeof data === "object" ? data : { data }),
  };

  if (isDev) {
    // In dev, print human-readable
    const prefix = `[${level.toUpperCase()}] ${message}`;
    return data ? [prefix, data] : [prefix];
  }
  
  // In prod, print structured JSON
  return [JSON.stringify(payload)];
}

export const logger = {
  info: (message: string, data?: any) => {
    console.log(...formatLog("info", message, data));
  },
  warn: (message: string, data?: any) => {
    console.warn(...formatLog("warn", message, data));
  },
  error: (message: string, data?: any) => {
    // Convert Error objects into JSON-friendly format
    let errData = data;
    if (data instanceof Error) {
      errData = {
        name: data.name,
        message: data.message,
        stack: data.stack,
      };
    } else if (data?.error instanceof Error) {
      errData = {
        ...data,
        error: {
          name: data.error.name,
          message: data.error.message,
          stack: data.error.stack,
        },
      };
    }
    console.error(...formatLog("error", message, errData));
  },
  debug: (message: string, data?: any) => {
    if (isDev) {
      console.debug(...formatLog("debug", message, data));
    }
  },
};
