import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { SHOWCASES } from '../showcases.config';

const BASE = (process.env.SKILLSHOME_BASE_URL ?? 'http://localhost:3001').replace(/\/$/, '');
const TOKEN = process.env.SKILLSHOME_TOKEN ?? '';
const PROFILE_ID = process.env.SKILLSHOME_PROFILE_ID ?? '';
const PUBLIC = (process.env.PUBLIC_BASE_URL ?? '').replace(/\/$/, '');
const here = dirname(fileURLToPath(import.meta.url));

async function main() {
  if (!TOKEN || !PROFILE_ID) {
    throw new Error('Set SKILLSHOME_TOKEN (pro_plus+) and SKILLSHOME_PROFILE_ID in the environment.');
  }
  if (!PUBLIC) {
    console.warn('PUBLIC_BASE_URL not set — live/scripted/artifact showcases will have no endpointUrl.');
  }

  const auth = { 'Content-Type': 'application/json', Authorization: `Bearer ${TOKEN}` };

  for (const s of SHOWCASES) {
    const endpointUrl = s.artifactPath
      ? `${PUBLIC}${s.artifactPath}`
      : s.routePath
        ? `${PUBLIC}${s.routePath}`
        : undefined;

    const res = await fetch(`${BASE}/api/showcases`, {
      method: 'POST',
      headers: auth,
      body: JSON.stringify({
        profileId: PROFILE_ID,
        title: s.title,
        skillType: s.skillType,
        fidelityTier: s.fidelityTier,
        deliveryModel: s.deliveryModel,
        endpointUrl,
        demoConfig: s.demoConfig,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
    if (!res.ok || !data.id) {
      console.error(`✗ ${s.title}: ${res.status} ${JSON.stringify(data)}`);
      continue;
    }
    console.log(`✓ ${s.title} → ${data.id}`);

    if (s.traceFixture) {
      const trace = JSON.parse(await readFile(join(here, '..', s.traceFixture), 'utf8')) as Record<string, unknown>;
      const tr = await fetch(`${BASE}/api/showcases/${data.id}/traces`, {
        method: 'POST',
        headers: auth,
        body: JSON.stringify({
          storageKey: `inline/${data.id}/trace.json`,
          summary: trace,
          capturedAt: new Date().toISOString(),
        }),
      });
      console.log(tr.ok ? '  ↳ replay trace added' : `  ↳ trace failed (${tr.status})`);
    }
  }

  console.log(`\nDone. Verify at ${BASE}/dashboard/showcases (and the public profile).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
