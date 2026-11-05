import { createHash, timingSafeEqual } from 'node:crypto';
import type { CheckResult } from './checks';

export interface Check {
  /** A failing critical check turns the whole report red (HTTP 503). */
  critical: boolean;
  run: () => Promise<CheckResult>;
}

export interface HealthReport {
  ok: boolean;
  checks: Record<string, CheckResult & { critical: boolean; ms: number }>;
}

const TIMEOUT_MS = 8_000;

/** Runs every check in parallel; a throw or a timeout is a failed check, never a failed report. */
export async function runChecks(checks: Record<string, Check>, timeoutMs = TIMEOUT_MS): Promise<HealthReport> {
  const entries = await Promise.all(
    Object.entries(checks).map(async ([name, check]) => {
      const started = performance.now();
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<CheckResult>((resolve) => {
        timer = setTimeout(() => resolve({ ok: false, detail: `timeout after ${timeoutMs} ms` }), timeoutMs);
      });
      const result = await Promise.race([
        check.run().catch(
          (error: unknown): CheckResult => ({
            ok: false,
            detail: (error instanceof Error ? error.message : String(error)).slice(0, 200),
          }),
        ),
        timeout,
      ]);
      clearTimeout(timer);
      return [name, { ...result, critical: check.critical, ms: Math.round(performance.now() - started) }] as const;
    }),
  );
  const checksByName = Object.fromEntries(entries);
  return { ok: Object.values(checksByName).every((c) => c.ok || !c.critical), checks: checksByName };
}

const digest = (value: string) => createHash('sha256').update(value).digest();

/** No key configured = the endpoint does not exist. Constant-time comparison. */
export function isAuthorized(provided: string | null, key: string | undefined): boolean {
  if (!key || !provided) return false;
  return timingSafeEqual(digest(provided), digest(key));
}
