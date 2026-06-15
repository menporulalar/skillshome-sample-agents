import { z } from 'zod';

/** The SkillsHome gateway posts this body to a builder endpoint. */
export const RunRequest = z.object({
  input: z.string().max(4000),
  scenario: z.string().max(2000).optional(),
});
export type RunRequestT = z.infer<typeof RunRequest>;

export interface RunResponse {
  output: string;
}

/** An agent: turns visitor input (+ optional scenario context) into output text. */
export type AgentHandler = (args: { input: string; scenario?: string }) => Promise<string>;
