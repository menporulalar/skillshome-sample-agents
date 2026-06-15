import { serve } from '@hono/node-server';
import { Hono, type Context } from 'hono';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { RunRequest, type AgentHandler } from './contract';
import { checkCaps } from './guard';
import { skillExtractor } from './agents/skillExtractor';
import { recruiterQa } from './agents/recruiterQa';
import { profileBuilder } from './agents/profileBuilder';
import { profileReport } from './agents/profileReport';
import { skillEvaluator } from './agents/skillEvaluator';
import { faultError, faultTimeout, faultOversize } from './agents/_faults';

const app = new Hono();
const here = dirname(fileURLToPath(import.meta.url));

app.get('/healthz', (c) => c.json({ ok: true }));

function clientIp(c: Context): string {
  return (
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    c.req.header('x-real-ip') ??
    'unknown'
  );
}

/** Mounts an agent at `path` with the SkillsHome gateway contract + usage caps. */
function mountAgent(path: string, handler: AgentHandler) {
  app.post(path, async (c) => {
    const cap = checkCaps(clientIp(c));
    if (!cap.ok) return c.json({ error: cap.reason }, 429);

    const body = await c.req.json().catch(() => ({}));
    const parsed = RunRequest.safeParse(body);
    if (!parsed.success) return c.json({ error: 'Invalid body: expected { input: string }' }, 400);

    try {
      const output = await handler(parsed.data);
      return c.json({ output });
    } catch (err) {
      return c.json({ error: err instanceof Error ? err.message : 'Agent error' }, 500);
    }
  });
}

// ── Live / scripted / artifact agents (synchronous, gateway-facing) ──────────
mountAgent('/agents/skill-extractor', skillExtractor);
mountAgent('/agents/recruiter-qa', recruiterQa);
mountAgent('/agents/profile-builder', profileBuilder);
mountAgent('/agents/profile-report', profileReport);
mountAgent('/agents/skill-evaluator', skillEvaluator);

// ── Negative-test fixtures ───────────────────────────────────────────────────
mountAgent('/agents/_error', faultError);
mountAgent('/agents/_timeout', faultTimeout);
mountAgent('/agents/_oversize', faultOversize);

// ── Static artifacts (artifact tier) ─────────────────────────────────────────
app.get('/artifacts/:name', async (c) => {
  const name = c.req.param('name').replace(/[^a-zA-Z0-9._-]/g, '');
  try {
    const text = await readFile(join(here, '..', 'fixtures', 'artifact', name), 'utf8');
    return c.body(text, 200, {
      'Content-Type': name.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'application/json',
    });
  } catch {
    return c.json({ error: 'Not found' }, 404);
  }
});

const port = Number(process.env.PORT ?? 8080);
serve({ fetch: app.fetch, port });
console.log(`skillshome-sample-agents listening on :${port}`);
