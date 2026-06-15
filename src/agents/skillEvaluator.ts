import { callModel } from '../llm';
import type { AgentHandler } from '../contract';

// Recreates SkillsHome's Evaluation grader (simplified). Packaged as a sandbox
// bundle in bundles/skill-evaluator for the platform-hosted tier.
const SYSTEM = `You are a skill evaluator. The input is a candidate's answer to a technical
question. Grade it 0–5 on correctness, clarity, and depth. Respond with "Score: X/5" on the
first line, then a two-line justification.`;

// May use a stronger model for grading quality (EVALUATOR_MODEL), else the default.
const MODEL = process.env.EVALUATOR_MODEL;

export const skillEvaluator: AgentHandler = ({ input }) =>
  callModel({ system: SYSTEM, input: input || 'No answer provided.', model: MODEL });
