// This file is the plugins' COPY of the telemetry values spnutils' contract holds (spn-support-ts
// `apps/utility-ts/src/contract/states/spdevex.ts` and `sptests.ts`), which the book states in the workspace
// construct's telemetry row. The hooks that write telemetry cannot load spnutils' contract when they run, so
// the values sit here, beside the writer `timing.ts`, in the contract's structure: one frozen object for each
// enum, named and spelled as the contract names it, and a type of the same name for its values.
//
// Nothing here is authored. toolchain-ts' `telemetry-copy.mjs` reads this file and the contract as text and
// holds them to each other enum for enum and value for value; a change to a value is made in the contract
// first. The stage mapping and the field patterns below are the two things the contract's book states beside
// the enums, and the plugins carry them here so the writer and the readers share one copy of each.

export const SPDevExWorkstreamWorkType = Object.freeze({
  DOCS: 'DOCS',
  CODE: 'CODE',
  GENERATED: 'GENERATED',
  DESIGN: 'DESIGN',
  TEST: 'TEST',
  RELEASE: 'RELEASE',
  PROOF: 'PROOF',
});
export type SPDevExWorkstreamWorkType = (typeof SPDevExWorkstreamWorkType)[keyof typeof SPDevExWorkstreamWorkType];

export const SPDevExAgentHookVerdictType = Object.freeze({
  PASS: 'PASS',
  NOTE: 'NOTE',
  DENY: 'DENY',
});
export type SPDevExAgentHookVerdictType = (typeof SPDevExAgentHookVerdictType)[keyof typeof SPDevExAgentHookVerdictType];

export const SPDevExWorkspaceTelemetryEventType = Object.freeze({
  SESSION_START: 'SESSION_START',
  USER_PROMPT_SUBMIT: 'USER_PROMPT_SUBMIT',
  PRE_TOOL_USE: 'PRE_TOOL_USE',
  POST_TOOL_USE: 'POST_TOOL_USE',
  POST_TOOL_USE_FAILURE: 'POST_TOOL_USE_FAILURE',
  SUBAGENT_STOP: 'SUBAGENT_STOP',
  STOP: 'STOP',
  COMMAND: 'COMMAND',
});
export type SPDevExWorkspaceTelemetryEventType = (typeof SPDevExWorkspaceTelemetryEventType)[keyof typeof SPDevExWorkspaceTelemetryEventType];

export const SPDevExAgentSkillType = Object.freeze({
  DEVEX_BOOTSTRAP: 'DEVEX_BOOTSTRAP',
  DEVEX_IDEATE: 'DEVEX_IDEATE',
  DEVEX_BUILD: 'DEVEX_BUILD',
  DEVEX_TEST: 'DEVEX_TEST',
  DEVEX_DELIVER: 'DEVEX_DELIVER',
  DEVEX_OPERATE: 'DEVEX_OPERATE',
  DEVEX_CHECK: 'DEVEX_CHECK',
  DEVEX_REPORT: 'DEVEX_REPORT',
  DEVEX_EXECUTE: 'DEVEX_EXECUTE',
  PRODUCT_BRIEF: 'PRODUCT_BRIEF',
  PRODUCT_SHAPE: 'PRODUCT_SHAPE',
  PRODUCT_REVIEW: 'PRODUCT_REVIEW',
  SURFACE_DESIGN: 'SURFACE_DESIGN',
  SURFACE_LANGUAGE: 'SURFACE_LANGUAGE',
  SURFACE_LIBRARY: 'SURFACE_LIBRARY',
  SURFACE_REVIEW: 'SURFACE_REVIEW',
  APPS_NEW: 'APPS_NEW',
  APPS_IMPLEMENT: 'APPS_IMPLEMENT',
  APPS_REVIEW: 'APPS_REVIEW',
  APPS_RUN: 'APPS_RUN',
  APPS_VERIFY: 'APPS_VERIFY',
  APPS_RELEASE: 'APPS_RELEASE',
  INFRA_NEW: 'INFRA_NEW',
  INFRA_IMPLEMENT: 'INFRA_IMPLEMENT',
  INFRA_REVIEW: 'INFRA_REVIEW',
  INFRA_RUN: 'INFRA_RUN',
  INFRA_VERIFY: 'INFRA_VERIFY',
  INFRA_RELEASE: 'INFRA_RELEASE',
});
export type SPDevExAgentSkillType = (typeof SPDevExAgentSkillType)[keyof typeof SPDevExAgentSkillType];

export const SPDevExAgentLensType = Object.freeze({
  STRATEGY: 'STRATEGY',
  LEAD: 'LEAD',
  ARCHITECT: 'ARCHITECT',
  SERVER_DEV: 'SERVER_DEV',
  WEB_DEV: 'WEB_DEV',
  QA: 'QA',
  INFRA: 'INFRA',
  PRODUCT: 'PRODUCT',
  UX: 'UX',
  UI: 'UI',
  MARKETING: 'MARKETING',
  VOICE: 'VOICE',
  SALES: 'SALES',
  BUSINESS: 'BUSINESS',
  GROWTH: 'GROWTH',
  SUPPORT: 'SUPPORT',
  FINANCE: 'FINANCE',
  TRUST: 'TRUST',
  DATA: 'DATA',
  AI: 'AI',
  PARTNER: 'PARTNER',
});
export type SPDevExAgentLensType = (typeof SPDevExAgentLensType)[keyof typeof SPDevExAgentLensType];

export const SPDevExAgentPanelVerdictType = Object.freeze({
  PASS: 'PASS',
  PASS_WITH_ADVICE: 'PASS_WITH_ADVICE',
  BLOCKED: 'BLOCKED',
});
export type SPDevExAgentPanelVerdictType = (typeof SPDevExAgentPanelVerdictType)[keyof typeof SPDevExAgentPanelVerdictType];

export const SPDevExStageType = Object.freeze({
  BOOTSTRAP: 'BOOTSTRAP',
  IDEATE: 'IDEATE',
  BUILD: 'BUILD',
  TEST: 'TEST',
  DELIVER: 'DELIVER',
  MEASURE: 'MEASURE',
  OPERATE: 'OPERATE',
});
export type SPDevExStageType = (typeof SPDevExStageType)[keyof typeof SPDevExStageType];

export const SPDevExWorkstreamArcType = Object.freeze({
  IDEATE: 'IDEATE',
  BUILD: 'BUILD',
  FOLLOW_UPS: 'FOLLOW_UPS',
});
export type SPDevExWorkstreamArcType = (typeof SPDevExWorkstreamArcType)[keyof typeof SPDevExWorkstreamArcType];

export const SPAppsTestTierType = Object.freeze({
  UNIT: 'UNIT',
  INTEGRATION: 'INTEGRATION',
  CONTRACT: 'CONTRACT',
  COMPONENT: 'COMPONENT',
  JOURNEY: 'JOURNEY',
});
export type SPAppsTestTierType = (typeof SPAppsTestTierType)[keyof typeof SPAppsTestTierType];

export const SPAppsTestBehaviourStatusType = Object.freeze({
  PLANNED: 'PLANNED',
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
  MANUAL: 'MANUAL',
});
export type SPAppsTestBehaviourStatusType = (typeof SPAppsTestBehaviourStatusType)[keyof typeof SPAppsTestBehaviourStatusType];

export const SPDevExWorkspaceTelemetryRowType = Object.freeze({
  TURN: 'TURN',
  CHECK: 'CHECK',
  COMMAND: 'COMMAND',
  TEST: 'TEST',
  PANEL: 'PANEL',
  FILE: 'FILE',
});
export type SPDevExWorkspaceTelemetryRowType = (typeof SPDevExWorkspaceTelemetryRowType)[keyof typeof SPDevExWorkspaceTelemetryRowType];

export const SPDevExWorkspaceTelemetryToolType = Object.freeze({
  READ: 'READ',
  EDIT: 'EDIT',
  WRITE: 'WRITE',
  MULTI_EDIT: 'MULTI_EDIT',
});
export type SPDevExWorkspaceTelemetryToolType = (typeof SPDevExWorkspaceTelemetryToolType)[keyof typeof SPDevExWorkspaceTelemetryToolType];

export const SPDevExWorkspaceTelemetryVersionType = Object.freeze({
  V1: 1,
});
export type SPDevExWorkspaceTelemetryVersionType = (typeof SPDevExWorkspaceTelemetryVersionType)[keyof typeof SPDevExWorkspaceTelemetryVersionType];


/** Claude Code's own hook event names, each translated once to the contract's value when a row is written. */
const CLAUDE_EVENTS: Readonly<Record<string, SPDevExWorkspaceTelemetryEventType>> = Object.freeze({
  SessionStart: SPDevExWorkspaceTelemetryEventType.SESSION_START,
  UserPromptSubmit: SPDevExWorkspaceTelemetryEventType.USER_PROMPT_SUBMIT,
  PreToolUse: SPDevExWorkspaceTelemetryEventType.PRE_TOOL_USE,
  PostToolUse: SPDevExWorkspaceTelemetryEventType.POST_TOOL_USE,
  PostToolUseFailure: SPDevExWorkspaceTelemetryEventType.POST_TOOL_USE_FAILURE,
  SubagentStop: SPDevExWorkspaceTelemetryEventType.SUBAGENT_STOP,
  Stop: SPDevExWorkspaceTelemetryEventType.STOP,
  command: SPDevExWorkspaceTelemetryEventType.COMMAND,
});

/** The contract's event value for Claude Code's hook event name (`SessionStart`, `command`), or for a value already in the contract's form; null for one the contract does not hold. */
export function eventValue(name: unknown): SPDevExWorkspaceTelemetryEventType | null {
  if (typeof name !== "string") return null;
  return CLAUDE_EVENTS[name] ?? known(SPDevExWorkspaceTelemetryEventType, name);
}

/** The workstream's number from its folder name (`042-restructure-first` is 42) or its dataset id (`55`), or null where the value is neither. */
export function workstreamNumber(folder: unknown): number | null {
  const found = typeof folder === "string" ? /^(\d{3})(?:-[a-z0-9][a-z0-9-]*)?$/.exec(folder) ?? /^([1-9]\d*)$/.exec(folder) : null;
  return found ? Number(found[1]) : null;
}

/** An arc folder split into its type and number: `N017` is BUILD and 17, `ideate` IDEATE, `follow-ups` FOLLOW_UPS; null and null where it is none of them. */
export function arcSplit(folder: unknown): { arcType: SPDevExWorkstreamArcType | null; arc: number | null } {
  if (folder === "ideate") return { arcType: SPDevExWorkstreamArcType.IDEATE, arc: null };
  if (folder === "follow-ups") return { arcType: SPDevExWorkstreamArcType.FOLLOW_UPS, arc: null };
  const found = typeof folder === "string" ? /^N(\d{3})$/.exec(folder) : null;
  return found ? { arcType: SPDevExWorkstreamArcType.BUILD, arc: Number(found[1]) } : { arcType: null, arc: null };
}

/** The workstream and arc fields a row's head holds, from the folders a call touched. */
/** A row's head: the workstream's id as a digit string (`42`, the contract's), and its arc split into type and number. */
export function workHead(workstream: unknown, arc: unknown): { workstream: string | null; arcType: SPDevExWorkstreamArcType | null; arc: number | null } {
  const number = workstreamNumber(held(workstream, WORKSTREAM_PATTERN));
  return { workstream: number === null ? null : String(number), ...arcSplit(held(arc, ARC_PATTERN)) };
}

/** Whether a row belongs to the workstream folder: its id (a digit string, or a number in a row written before) matches, or (a row written before the split) its folder name does. */
export function rowInWorkstream(row: { workstream?: unknown }, folder: string): boolean {
  if (typeof row.workstream === "number") return row.workstream === workstreamNumber(folder);
  if (typeof row.workstream === "string" && /^\d+$/.test(row.workstream)) return Number(row.workstream) === workstreamNumber(folder);
  return row.workstream === folder;
}

/** An arc's address (`N017`, `ideate`, `follow-ups`) as a row names its arc: by type and number, or (a row written before the split) by the address itself. */
export function rowArcAddress(row: { arcType?: unknown; arc?: unknown }): string | null {
  if (row.arcType === "IDEATE") return "ideate";
  if (row.arcType === "FOLLOW_UPS") return "follow-ups";
  if (row.arcType === "BUILD" && typeof row.arc === "number") return `N${String(row.arc).padStart(3, "0")}`;
  return typeof row.arc === "string" ? row.arc : null;
}

/** The workstream, arc, part and retry patterns a row's free-text fields are held to; the first three are the contract's own. */
export const WORKSTREAM_PATTERN = /^\d{3}-[a-z0-9][a-z0-9-]*$/;
export const ARC_PATTERN = /^(N\d{3}|ideate|follow-ups)$/;
export const PART_PATTERN = /^[a-z0-9][a-z0-9-]*(?:-O\d+)?$/;
/** A row's id, or the id of the row a retry points at: a message id or a short random id. */
export const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
/** A hook check's name, and a test run's project id. */
export const CHECK_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
export const NODE_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/** The value where it matches the pattern, else null: a value that does not look like what its field holds is never written. */
export function held(value: unknown, pattern: RegExp): string | null {
  return typeof value === "string" && pattern.test(value) ? value : null;
}

/** The contract's value of an enum for `value`, or null where the enum holds none like it. */
export function known<T extends string>(values: Readonly<Record<string, T | number>>, value: unknown): T | null {
  return typeof value === "string" && (Object.values(values) as unknown[]).includes(value) ? value as T : null;
}

/** The skill a Skill call names (`spn-devex:execute`, or a bare `execute`) as its value of SPDevExAgentSkillType; null for one the copy does not know. */
export function skillValue(name: unknown): SPDevExAgentSkillType | null {
  if (typeof name !== "string") return null;
  const bare = name.trim().replace(/^\//, "");
  const [plugin, folder] = bare.includes(":") ? bare.split(":", 2) : ["spn-devex", bare];
  const domain = plugin.replace(/^spn-/, "").toUpperCase();
  return known(SPDevExAgentSkillType, `${domain}_${folder.toUpperCase().replace(/-/g, "_")}`);
}

/**
 * The one mapping from a row's skill and work to a DevEx stage, written when the row is written (the
 * skills construct). A devex stage skill gives its own stage; a provider's NEW gives BUILD, VERIFY TEST, IMPLEMENT,
 * REVIEW and RUN BUILD, RELEASE DELIVER, a surface skill DESIGN, and a product skill and DEVEX_BOOTSTRAP IDEATE; every other skill, and no skill, takes it from the work: DOCS, CODE and GENERATED are BUILD, TEST and PROOF are TEST, RELEASE is DELIVER; no
 * work, no stage.
 */
export function stageOf(skill: string | null | undefined, work: string | null | undefined): SPDevExStageType | null {
  const S = SPDevExStageType;
  switch (skill) {
    case "DEVEX_BOOTSTRAP": return S.IDEATE;      // Bootstrap is no stage: the first workstream it names is the organization's shape
    case "DEVEX_IDEATE": return S.IDEATE;
    case "DEVEX_BUILD": return S.BUILD;
    case "DEVEX_TEST": return S.TEST;
    case "DEVEX_DELIVER": return S.DELIVER;
    case "DEVEX_OPERATE": return S.OPERATE;
    case "APPS_NEW": case "INFRA_NEW": return S.BUILD;
    case "APPS_VERIFY": case "INFRA_VERIFY": return S.TEST;
    case "APPS_IMPLEMENT": case "INFRA_IMPLEMENT": case "APPS_REVIEW": case "INFRA_REVIEW": case "APPS_RUN": case "INFRA_RUN": return S.BUILD;
    case "APPS_RELEASE": case "INFRA_RELEASE": return S.DELIVER;
    case "SURFACE_DESIGN": case "SURFACE_LANGUAGE": case "SURFACE_LIBRARY": case "SURFACE_REVIEW": return S.DESIGN;
    case "PRODUCT_BRIEF": case "PRODUCT_SHAPE": case "PRODUCT_REVIEW": return S.IDEATE;
    default: {
      // A skill that gives no stage of its own (or none) takes it from the work.
      const W = SPDevExWorkstreamWorkType;
      if (work === W.DOCS || work === W.CODE || work === W.GENERATED) return S.BUILD;
      if (work === W.TEST || work === W.PROOF) return S.TEST;
      if (work === W.RELEASE) return S.DELIVER;
      return null;
    }
  }
}

/** Every enum the copy holds, by the contract's name, for a reader that looks one up. */
export const TELEMETRY_VALUES = Object.freeze({
  SPDevExWorkstreamWorkType, SPDevExAgentHookVerdictType, SPDevExWorkspaceTelemetryEventType, SPDevExAgentSkillType,
  SPDevExAgentLensType, SPDevExAgentPanelVerdictType, SPDevExStageType, SPDevExWorkstreamArcType, SPAppsTestTierType, SPAppsTestBehaviourStatusType,
  SPDevExWorkspaceTelemetryRowType, SPDevExWorkspaceTelemetryToolType, SPDevExWorkspaceTelemetryVersionType,
});
