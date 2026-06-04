export type PhaseName = "hot" | "warm" | "cold" | "frozen" | "delete";

export const PHASE_ORDER: PhaseName[] = ["hot", "warm", "cold", "frozen", "delete"];

export interface RolloverConfig {
  maxAge: string;
  maxPrimaryShardSize: string;
  maxDocs: string;
}

export interface PhaseActions {
  rollover?: RolloverConfig;
  shrink?: { numberOfShards: number };
  forcemerge?: { maxNumSegments: number };
  set_priority?: { priority: number };
  searchable_snapshot?: { snapshotRepository: string };
  readonly?: true;
  delete?: true;
  wait_for_snapshot?: { policy: string };
}

export interface PhaseSettings {
  minAge: string;
  actions: PhaseActions;
}

export const DEFAULT_PHASE_SETTINGS: Record<PhaseName, PhaseSettings> = {
  hot: {
    minAge: "0ms",
    actions: {
      rollover: { maxAge: "30d", maxPrimaryShardSize: "50gb", maxDocs: "" },
      set_priority: { priority: 100 },
    },
  },
  warm: {
    minAge: "30d",
    actions: {
      shrink: { numberOfShards: 1 },
      forcemerge: { maxNumSegments: 1 },
      set_priority: { priority: 50 },
    },
  },
  cold: {
    minAge: "90d",
    actions: {
      set_priority: { priority: 0 },
    },
  },
  frozen: {
    minAge: "180d",
    actions: {},
  },
  delete: {
    minAge: "365d",
    actions: { delete: true },
  },
};

export const DEFAULT_ACTION_CONFIG: { [K in keyof PhaseActions]-?: NonNullable<PhaseActions[K]> } = {
  rollover: { maxAge: "30d", maxPrimaryShardSize: "50gb", maxDocs: "" },
  shrink: { numberOfShards: 1 },
  forcemerge: { maxNumSegments: 1 },
  set_priority: { priority: 100 },
  searchable_snapshot: { snapshotRepository: "" },
  readonly: true,
  delete: true,
  wait_for_snapshot: { policy: "" },
};

export const PHASE_ACTIONS: Record<PhaseName, (keyof PhaseActions)[]> = {
  hot: ["rollover", "set_priority"],
  warm: ["shrink", "forcemerge", "set_priority", "readonly"],
  cold: ["searchable_snapshot", "set_priority", "readonly"],
  frozen: ["searchable_snapshot"],
  delete: ["delete", "wait_for_snapshot"],
};

export const ACTION_LABELS: Record<keyof PhaseActions, string> = {
  rollover: "Rollover",
  shrink: "Shrink",
  forcemerge: "Force merge",
  set_priority: "Set priority",
  searchable_snapshot: "Searchable snapshot",
  readonly: "Read-only",
  delete: "Delete",
  wait_for_snapshot: "Wait for snapshot",
};

export function generatePolicy(
  activePhases: PhaseName[],
  settings: Record<PhaseName, PhaseSettings>,
  policyName: string
): string {
  const phases: Record<string, unknown> = {};

  for (const phase of PHASE_ORDER) {
    if (!activePhases.includes(phase)) continue;
    const s = settings[phase];
    const a = s.actions;
    const actions: Record<string, unknown> = {};

    if (a.rollover) {
      const r: Record<string, unknown> = {};
      if (a.rollover.maxAge) r.max_age = a.rollover.maxAge;
      if (a.rollover.maxPrimaryShardSize) r.max_primary_shard_size = a.rollover.maxPrimaryShardSize;
      if (a.rollover.maxDocs) r.max_docs = parseInt(a.rollover.maxDocs, 10);
      if (Object.keys(r).length) actions.rollover = r;
    }
    if (a.shrink) actions.shrink = { number_of_shards: a.shrink.numberOfShards };
    if (a.forcemerge) actions.forcemerge = { max_num_segments: a.forcemerge.maxNumSegments };
    if (a.set_priority !== undefined) actions.set_priority = { priority: a.set_priority.priority };
    if (a.searchable_snapshot?.snapshotRepository)
      actions.searchable_snapshot = { snapshot_repository: a.searchable_snapshot.snapshotRepository };
    if (a.readonly) actions.readonly = {};
    if (a.delete) actions.delete = {};
    if (a.wait_for_snapshot?.policy) actions.wait_for_snapshot = { policy: a.wait_for_snapshot.policy };

    phases[phase] = { min_age: s.minAge || "0ms", actions };
  }

  const name = policyName.trim() || "my-policy";
  return `PUT _ilm/policy/${name}\n` + JSON.stringify({ policy: { phases } }, null, 2);
}
