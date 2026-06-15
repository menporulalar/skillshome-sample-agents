import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { runProfileBuilder } from '../src/agents/profileBuilder';

const here = dirname(fileURLToPath(import.meta.url));

async function main() {
  const { steps } = await runProfileBuilder();
  const out = join(here, '..', 'fixtures', 'replay', 'profile-builder.trace.json');
  await writeFile(out, JSON.stringify({ steps, stepCount: steps.length }, null, 2));
  console.log(`Wrote ${steps.length}-step trace → ${out}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
