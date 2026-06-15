import { callModel } from '../llm';
import type { AgentHandler } from '../contract';

// Recreates SkillsHome's SkillExtractorAgent (simplified, standalone).
const SYSTEM = `You are a skill-extraction agent. Given a résumé snippet or experience blurb,
list the concrete technical/professional skills it demonstrates. For each: skill name, an
estimated proficiency (beginner | intermediate | advanced), and a one-line justification.
Be concise. If no skills are present, say so.`;

export const skillExtractor: AgentHandler = ({ input }) =>
  callModel({ system: SYSTEM, input: input || 'No input provided.' });
