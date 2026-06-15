import type { AgentHandler } from '../contract';

// Negative-test fixtures — exercise the SkillsHome gateway's error handling.
export const faultError: AgentHandler = async () => {
  throw new Error('Intentional fault (500) — gateway should surface 502.');
};

export const faultTimeout: AgentHandler = async () => {
  await new Promise((r) => setTimeout(r, 30_000)); // > gateway 20s timeout
  return 'should never return in time';
};

export const faultOversize: AgentHandler = async () => 'x'.repeat(200_000); // > 100KB cap
