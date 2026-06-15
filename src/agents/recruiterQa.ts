import { callModel } from '../llm';
import type { AgentHandler } from '../contract';

// Recreates SkillsHome's recruiter RAG chat (simplified). Grounded on ONE fixed candidate.
const SAMPLE_CANDIDATE = `Candidate: Maya Chen — Senior AI Engineer (6 yrs).
Skills: agent orchestration (LangGraph, MCP), RAG (pgvector), TypeScript, Python, code-review automation.
Experience: led a 4-engineer team building an internal coding assistant; shipped a RAG search used by 40k users.`;

const SYSTEM = `You answer recruiter questions about ONE fixed candidate, using ONLY the profile
below. If a question is outside this profile, reply exactly: "Out of scope for this demo profile."
Be concise and factual.

${SAMPLE_CANDIDATE}`;

export const recruiterQa: AgentHandler = ({ input, scenario }) =>
  callModel({
    system: scenario ? `${SYSTEM}\n\nScenario: ${scenario}` : SYSTEM,
    input: input || 'No question provided.',
  });
