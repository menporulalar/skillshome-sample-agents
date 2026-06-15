import { callModel } from '../llm';
import type { AgentHandler } from '../contract';

// Recreates SkillsHome's ProfileScoring / PDF report (simplified). Output is the
// artifact; a sample is also shipped in fixtures/artifact and served at /artifacts.
const SYSTEM = `You generate a concise scored profile report in Markdown:
a one-line summary, a skills table with a 1–5 score per skill, and 2 improvement suggestions.
Keep it under 250 words.`;

export const profileReport: AgentHandler = ({ input }) =>
  callModel({
    system: SYSTEM,
    input: input || 'Profile: Senior AI Engineer with LangGraph, RAG, and TypeScript experience.',
    maxTokens: 900,
  });
