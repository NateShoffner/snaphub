export type PhaseName = "hot" | "warm" | "cold" | "frozen" | "delete";

export const PHASE_ORDER: PhaseName[] = ["hot", "warm", "cold", "frozen", "delete"];

export interface ActionSummary {
  name: string;
  detail: string;
}

export interface ParsedPhase {
  name: PhaseName;
  minAge: string | null;
  actions: ActionSummary[];
}

export interface ParsedPolicy {
  phases: ParsedPhase[];
}

function summarize(name: string, cfg: Record<string, unknown>): string {
  switch (name) {
    case "rollover": {
      const parts: string[] = [];
      if (cfg.max_age) parts.push(`age: ${cfg.max_age}`);
      if (cfg.max_primary_shard_size) parts.push(`size: ${cfg.max_primary_shard_size}`);
      if (cfg.max_size) parts.push(`size: ${cfg.max_size}`);
      if (cfg.max_docs) parts.push(`docs: ${Number(cfg.max_docs).toLocaleString()}`);
      return parts.join(" · ");
    }
    case "shrink": {
      const n = cfg.number_of_shards;
      return n !== undefined ? `${n} shard${n !== 1 ? "s" : ""}` : "";
    }
    case "forcemerge": {
      const n = cfg.max_num_segments;
      return n !== undefined ? `${n} segment${n !== 1 ? "s" : ""}` : "";
    }
    case "set_priority":
      return cfg.priority !== undefined ? `${cfg.priority}` : "";
    case "searchable_snapshot":
      return cfg.snapshot_repository ? `${cfg.snapshot_repository}` : "";
    case "downsample":
      return cfg.fixed_interval ? `${cfg.fixed_interval}` : "";
    case "wait_for_snapshot":
      return cfg.policy ? `${cfg.policy}` : "";
    default:
      return "";
  }
}

export function parsePolicy(input: string): ParsedPolicy | { error: string } {
  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(input.trim()) as Record<string, unknown>;
  } catch {
    return { error: "Invalid JSON." };
  }

  // Accept {"policy":{"phases":{...}}} or {"phases":{...}} or {"hot":...,"warm":...}
  let phasesRaw: Record<string, unknown> | null = null;

  if (obj.policy && typeof obj.policy === "object") {
    const p = obj.policy as Record<string, unknown>;
    if (p.phases && typeof p.phases === "object") phasesRaw = p.phases as Record<string, unknown>;
  }
  if (!phasesRaw && obj.phases && typeof obj.phases === "object") {
    phasesRaw = obj.phases as Record<string, unknown>;
  }
  if (!phasesRaw && PHASE_ORDER.some((p) => p in obj)) {
    phasesRaw = obj;
  }

  if (!phasesRaw) {
    return { error: 'No phases found. Paste a full ILM policy, a "phases" object, or a GET /_ilm/policy response.' };
  }

  const phases: ParsedPhase[] = [];

  for (const name of PHASE_ORDER) {
    if (!(name in phasesRaw)) continue;
    const phase = phasesRaw[name] as Record<string, unknown>;
    const minAge = (phase.min_age as string | undefined) ?? null;
    const actionsRaw = (phase.actions as Record<string, unknown> | undefined) ?? {};

    const actions: ActionSummary[] = Object.entries(actionsRaw).map(([n, cfg]) => ({
      name: n,
      detail: summarize(n, (cfg as Record<string, unknown>) ?? {}),
    }));

    phases.push({ name, minAge, actions });
  }

  if (phases.length === 0) {
    return { error: "No recognized phases found. Expected: hot, warm, cold, frozen, or delete." };
  }

  return { phases };
}

export const EXAMPLE_POLICY = JSON.stringify(
  {
    policy: {
      phases: {
        hot: {
          min_age: "0ms",
          actions: {
            rollover: { max_primary_shard_size: "50gb", max_age: "30d" },
            set_priority: { priority: 100 },
          },
        },
        warm: {
          min_age: "30d",
          actions: {
            shrink: { number_of_shards: 1 },
            forcemerge: { max_num_segments: 1 },
            set_priority: { priority: 50 },
          },
        },
        cold: {
          min_age: "60d",
          actions: {
            searchable_snapshot: { snapshot_repository: "my-snapshot-repo" },
            set_priority: { priority: 0 },
          },
        },
        delete: {
          min_age: "90d",
          actions: { delete: {} },
        },
      },
    },
  },
  null,
  2
);
