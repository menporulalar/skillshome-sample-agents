import { callModel } from '../llm';
import type { AgentHandler } from '../contract';

// Recreates SkillsHome's ingestion pipeline (extract → parse → assemble) as a
// multi-step run. The step trace (below) is what powers the replay tier.
export interface ReplayStep {
  kind: 'thought' | 'tool_call' | 'output';
  tool?: string;
  content: string;
}

const SAMPLE_RESUME = `Jordan Lee — built a customer-support agent with LangGraph + Claude;
integrated MCP tools; deployed on AWS. Prior: backend engineer (Node, Postgres), 3 yrs.`;

/** Multi-step run that emits a trace. Used live and by scripts/capture-trace.ts. */
export async function runProfileBuilder(resume: string = SAMPLE_RESUME): Promise<{
  steps: ReplayStep[];
  profile: string;
}> {
  const steps: ReplayStep[] = [];
  steps.push({ kind: 'thought', content: 'Plan: extract skills, parse experience, then assemble a profile summary.' });

  const skills = await callModel({
    system: 'Extract a short comma-separated list of skills from the text. Skills only.',
    input: resume,
  });
  steps.push({ kind: 'tool_call', tool: 'skill-extractor', content: `extract_skills(resume) → ${skills}` });

  const experience = await callModel({
    system: 'Summarize the work experience in one sentence.',
    input: resume,
  });
  steps.push({ kind: 'tool_call', tool: 'experience-parser', content: `parse_experience(resume) → ${experience}` });

  const profile = await callModel({
    system: 'Write a 2-sentence professional profile summary from the skills and experience provided.',
    input: `Skills: ${skills}\nExperience: ${experience}`,
  });
  steps.push({ kind: 'output', content: profile });

  return { steps, profile };
}

export const profileBuilder: AgentHandler = async ({ input }) => {
  const { profile } = await runProfileBuilder(input || SAMPLE_RESUME);
  return profile;
};
