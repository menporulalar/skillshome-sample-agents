// Single source of truth: each sample agent → the SkillsHome showcase to create.
// Consumed by scripts/register-showcases.ts. Mirrors the SkillsHome enums by value
// (kept as local string unions so this repo has no dependency on skillshome-app).

export type SkillType = 'chat' | 'coding' | 'data' | 'voice' | 'workflow';
export type FidelityTier = 'live' | 'scripted' | 'replay' | 'artifact' | 'attestation';
export type DeliveryModel = 'builder_hosted' | 'platform_hosted';

export interface ShowcaseSeed {
  agent: string;
  title: string;
  skillType: SkillType;
  fidelityTier: FidelityTier;
  deliveryModel?: DeliveryModel;
  /** Appended to PUBLIC_BASE_URL → the showcase endpointUrl (live/scripted). */
  routePath?: string;
  /** Appended to PUBLIC_BASE_URL → the showcase endpointUrl (artifact tier). */
  artifactPath?: string;
  /** Server-side only; passed as demoConfig (scripted lockdown / scenario). */
  demoConfig?: Record<string, unknown>;
  /** Relative path to a replay trace fixture (replay tier). */
  traceFixture?: string;
}

export const SHOWCASES: ShowcaseSeed[] = [
  {
    agent: 'skill-extractor',
    title: 'Skill Extractor',
    skillType: 'data',
    fidelityTier: 'live',
    deliveryModel: 'builder_hosted',
    routePath: '/agents/skill-extractor',
  },
  {
    agent: 'recruiter-qa',
    title: 'Recruiter Q&A',
    skillType: 'chat',
    fidelityTier: 'scripted',
    deliveryModel: 'builder_hosted',
    routePath: '/agents/recruiter-qa',
    demoConfig: {
      scenario: "Answer only about the sample candidate 'Maya Chen'.",
      suggestedPrompts: ['What are their strongest skills?', 'Have they led teams?'],
      allowedInputs: [
        'What are their strongest skills?',
        'Have they led teams?',
        'Are they a fit for a senior backend role?',
      ],
    },
  },
  {
    agent: 'profile-builder',
    title: 'Profile Builder',
    skillType: 'workflow',
    fidelityTier: 'replay',
    traceFixture: 'fixtures/replay/profile-builder.trace.json',
  },
  {
    agent: 'profile-report',
    title: 'CV / Profile Report',
    skillType: 'data',
    fidelityTier: 'artifact',
    artifactPath: '/artifacts/sample-profile-report.md',
  },
  {
    agent: 'skill-evaluator',
    title: 'Skill Evaluator',
    skillType: 'workflow',
    fidelityTier: 'live',
    deliveryModel: 'platform_hosted', // exercises the sandbox → replay fallback path
  },
  {
    agent: 'reference-verifier',
    title: 'Reference Verifier',
    skillType: 'chat',
    fidelityTier: 'attestation', // not publicly routed; promote to `assessed` via admin verify
  },
];
