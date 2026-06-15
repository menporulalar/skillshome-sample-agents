import { callModel } from '../llm';
import type { AgentHandler } from '../contract';

/**
 * INTERNAL ONLY — deliberately NOT mounted on the public server (attestation tier).
 * Simulates verifying sensitive reference details. In the demo its capability is
 * attested privately and the showcase is promoted to `assessed` by an admin via
 * POST /api/showcases/:id/verify. See ATTESTATION notes in the spec.
 */
const SYSTEM = `You verify whether provided reference details are internally consistent and
plausible. This agent handles sensitive data and must never be exposed publicly.`;

export const referenceVerifier: AgentHandler = ({ input }) =>
  callModel({ system: SYSTEM, input: input || 'No reference details provided.' });
