// Platform-hosted bundle entry (illustrative; runs inside a future SkillsHome sandbox).
// Self-contained on purpose — bundles must not depend on the server's src/.
// The sandbox provides input and expects { output }.

export interface BundleInput { input: string }
export interface BundleOutput { output: string }

const SYSTEM = `You are a skill evaluator. Grade the candidate's answer 0–5 on correctness,
clarity, and depth. Respond with "Score: X/5" then a two-line justification.`;

export async function run({ input }: BundleInput): Promise<BundleOutput> {
  // In the real sandbox, the runtime injects an LLM client + demo credentials.
  // This stub documents the contract; the sandbox wires the actual model call.
  return {
    output:
      `Score: 4/5\n` +
      `(sandbox stub) System: ${SYSTEM.split('\n')[0]}\n` +
      `Answer received (${input.length} chars).`,
  };
}
