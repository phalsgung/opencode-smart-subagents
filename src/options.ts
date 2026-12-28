export type Delivery = "steer" | "queue";

export interface ModelRef {
  providerID: string;
  id: string;
  variant?: string;
}

export interface Settings {
  /** How a child's report enters the parent: at its next step, or after its current run. */
  resultDelivery: Delivery;
  /** Delay between keepalive pings for standby children with keepalive enabled. */
  keepaliveDelayMs: number;
  /** Maximum number of keepalive pings per standby child before the loop stops. */
  keepaliveMaxPings: number;
}

/** Parses "providerID/modelID" or "providerID/modelID#variant"; the model ID may itself contain slashes. */
export function parseModelRef(value: string): ModelRef | undefined {
  const [ref, variant, extra] = value.trim().split("#");
  if (extra !== undefined || !ref) return undefined;
  const slash = ref.indexOf("/");
  if (slash <= 0 || slash === ref.length - 1) return undefined;
  return { providerID: ref.slice(0, slash), id: ref.slice(slash + 1), ...(variant ? { variant } : {}) };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

/** Reads plugin options. Invalid values fall back to defaults and are reported through `warn`. */
export function readSettings(options: unknown, warn: (message: string) => void): Settings {
  const input = isRecord(options) ? options : {};
  const settings: Settings = { resultDelivery: "steer", keepaliveDelayMs: 30_000, keepaliveMaxPings: 5 };

  if (input.resultDelivery !== undefined) {
    if (input.resultDelivery === "steer" || input.resultDelivery === "queue") settings.resultDelivery = input.resultDelivery;
    else warn('resultDelivery must be "steer" or "queue"; using "steer"');
  }
  if (input.keepaliveDelayMs !== undefined) {
    if (typeof input.keepaliveDelayMs === "number" && Number.isFinite(input.keepaliveDelayMs) && input.keepaliveDelayMs > 0) settings.keepaliveDelayMs = input.keepaliveDelayMs;
    else warn('keepaliveDelayMs must be a positive number; using 30000');
  }
  if (input.keepaliveMaxPings !== undefined) {
    if (typeof input.keepaliveMaxPings === "number" && Number.isInteger(input.keepaliveMaxPings) && input.keepaliveMaxPings > 0) settings.keepaliveMaxPings = input.keepaliveMaxPings;
    else warn('keepaliveMaxPings must be a positive integer; using 5');
  }
  return settings;
}