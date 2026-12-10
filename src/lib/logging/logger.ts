type Level = "debug" | "info" | "warn" | "error";

const order: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const configured = (process.env.LOG_LEVEL as Level) ?? "info";
const minimum = order[configured] ?? order.info;

/** Redact obvious sensitive keys before a value reaches the log. */
const secretKey = /(password|secret|token|authorization|cookie|key)/i;

function redact(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redact);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
        key,
        secretKey.test(key) ? "[redacted]" : redact(entry),
      ]),
    );
  }
  return value;
}

function write(level: Level, event: string, data?: Record<string, unknown>) {
  if (order[level] < minimum) return;
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...(data ? (redact(data) as Record<string, unknown>) : {}),
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (event: string, data?: Record<string, unknown>) =>
    write("debug", event, data),
  info: (event: string, data?: Record<string, unknown>) =>
    write("info", event, data),
  warn: (event: string, data?: Record<string, unknown>) =>
    write("warn", event, data),
  error: (event: string, data?: Record<string, unknown>) =>
    write("error", event, data),
};
