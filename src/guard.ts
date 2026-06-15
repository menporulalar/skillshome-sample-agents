/**
 * In-memory usage caps for the standalone service (defense in depth — SkillsHome
 * also caps at the gateway). Swap for Redis if this ever runs multi-instance.
 */
const RUNS_PER_IP_PER_HOUR = Number(process.env.AGENT_RUNS_PER_IP_PER_HOUR ?? 60);
const DAILY_CAP = Number(process.env.AGENT_DAILY_REQUEST_CAP ?? 2000);

const ipHits = new Map<string, { count: number; resetAt: number }>();
let daily = { count: 0, day: '' };

export function checkCaps(ip: string): { ok: true } | { ok: false; reason: string } {
  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);

  if (daily.day !== today) daily = { count: 0, day: today };
  if (daily.count >= DAILY_CAP) return { ok: false, reason: 'Daily demo budget reached.' };

  const hourKey = `${ip}:${Math.floor(now / 3_600_000)}`;
  const entry = ipHits.get(hourKey);
  if (entry && entry.count >= RUNS_PER_IP_PER_HOUR) {
    return { ok: false, reason: 'Too many requests from this IP. Try again later.' };
  }
  ipHits.set(hourKey, { count: (entry?.count ?? 0) + 1, resetAt: now + 3_600_000 });
  daily.count += 1;

  if (ipHits.size > 5000) {
    for (const [k, v] of ipHits) if (v.resetAt < now) ipHits.delete(k);
  }
  return { ok: true };
}
