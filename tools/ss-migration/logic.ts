export type MountStorage = "shared_cache" | "full_copy";

export type StepCluster = "source" | "target" | "both";

export interface MigrationState {
  // Cluster labels (cosmetic, used in the generated comments)
  sourceLabel: string;
  targetLabel: string;

  // Data stream and index
  dataStream: string;
  backingIndex: string;
  sourceIndexPrefix: string;

  // Snapshot
  sourceRepo: string;
  snapshotName: string;
  targetRepo: string;

  // Mount
  renameEnabled: boolean;
  renamePrefix: string;
  mountStorage: MountStorage;
  waitForCompletion: boolean;
  numberOfReplicas: string;
  ignoreIndexSettings: string;
  extraIndexSettings: string;

  // ILM
  ilmPolicyName: string;
  includePolicyCreation: boolean;
  deleteMinAge: string;
  deleteSearchableSnapshot: boolean;
  reapplyIlm: boolean;

  // Steps
  createDataStreamIfMissing: boolean;
  attachToDataStream: boolean;
  verifyCounts: boolean;
  includeNotes: boolean;
}

export const INITIAL_STATE: MigrationState = {
  sourceLabel: "Source cluster",
  targetLabel: "Target cluster",
  dataStream: "",
  backingIndex: "",
  sourceIndexPrefix: "partial-",
  sourceRepo: "",
  snapshotName: "",
  targetRepo: "",
  renameEnabled: true,
  renamePrefix: "restored-",
  mountStorage: "shared_cache",
  waitForCompletion: true,
  numberOfReplicas: "0",
  ignoreIndexSettings: "index.lifecycle.name, index.lifecycle.rollover_alias, index.refresh_interval",
  extraIndexSettings: "",
  ilmPolicyName: "",
  includePolicyCreation: true,
  deleteMinAge: "190d",
  deleteSearchableSnapshot: false,
  reapplyIlm: true,
  createDataStreamIfMissing: true,
  attachToDataStream: true,
  verifyCounts: true,
  includeNotes: true,
};

export const STORAGE_OPTIONS: { value: MountStorage; label: string }[] = [
  { value: "shared_cache", label: "shared_cache (partial mount, frozen tier)" },
  { value: "full_copy", label: "full_copy (full mount, cold tier)" },
];

export const PREFIX_PRESETS = ["", "partial-", "restored-", "partial-restored-"];

function or(value: string, fallback: string): string {
  const trimmed = value.trim();
  return trimmed === "" ? fallback : trimmed;
}

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export interface ResolvedNames {
  dataStream: string;
  backingIndex: string;
  sourceIndex: string;
  mountedIndex: string;
  sourceRepo: string;
  targetRepo: string;
  snapshot: string;
  policy: string;
  sourceLabel: string;
  targetLabel: string;
}

export function resolveNames(s: MigrationState): ResolvedNames {
  const backingIndex = or(s.backingIndex, "<backing-index>");
  return {
    dataStream: or(s.dataStream, "<data-stream>"),
    backingIndex,
    sourceIndex: s.sourceIndexPrefix.trim() + backingIndex,
    mountedIndex: (s.renameEnabled ? s.renamePrefix.trim() : "") + backingIndex,
    sourceRepo: or(s.sourceRepo, "<source-repo>"),
    targetRepo: or(s.targetRepo, "<target-repo>"),
    snapshot: or(s.snapshotName, "<snapshot-name>"),
    policy: or(s.ilmPolicyName, "<restored-ilm-policy>"),
    sourceLabel: or(s.sourceLabel, "Source cluster"),
    targetLabel: or(s.targetLabel, "Target cluster"),
  };
}

export function buildPolicyBody(s: MigrationState): Record<string, unknown> {
  return {
    policy: {
      phases: {
        hot: {
          min_age: "0ms",
          actions: {},
        },
        delete: {
          min_age: or(s.deleteMinAge, "190d"),
          actions: {
            delete: {
              delete_searchable_snapshot: s.deleteSearchableSnapshot,
            },
          },
        },
      },
    },
  };
}

export function buildMountBody(s: MigrationState): Record<string, unknown> {
  const n = resolveNames(s);
  const body: Record<string, unknown> = { index: n.backingIndex };

  if (n.mountedIndex !== n.backingIndex) body.renamed_index = n.mountedIndex;

  const indexSettings: Record<string, unknown> = {};
  const replicas = parseInt(s.numberOfReplicas, 10);
  if (!Number.isNaN(replicas)) indexSettings["index.number_of_replicas"] = replicas;
  if (s.ilmPolicyName.trim()) indexSettings["index.lifecycle.name"] = s.ilmPolicyName.trim();
  if (s.extraIndexSettings.trim()) {
    try {
      const extra = JSON.parse(s.extraIndexSettings) as Record<string, unknown>;
      Object.assign(indexSettings, extra);
    } catch {
      // Reported separately through validate()
    }
  }
  if (Object.keys(indexSettings).length) body.index_settings = indexSettings;

  const ignored = splitList(s.ignoreIndexSettings);
  if (ignored.length) body.ignore_index_settings = ignored;

  return body;
}

interface Block {
  notes?: string[];
  command?: string;
}

export interface MigrationStep {
  id: number;
  title: string;
  cluster: StepCluster;
  body: string;
}

function renderBlocks(blocks: Block[], includeNotes: boolean): string {
  const parts: string[] = [];
  for (const block of blocks) {
    const lines: string[] = [];
    if (includeNotes && block.notes) {
      lines.push(...block.notes.map((note) => `# ${note}`));
    }
    if (block.command) lines.push(block.command);
    if (lines.length) parts.push(lines.join("\n"));
  }
  return parts.join("\n\n");
}

function json(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export function generateSteps(s: MigrationState): MigrationStep[] {
  const n = resolveNames(s);
  const steps: MigrationStep[] = [];

  const push = (id: number, title: string, cluster: StepCluster, blocks: Block[]) => {
    steps.push({ id, title, cluster, body: renderBlocks(blocks, s.includeNotes) });
  };

  // Step 1
  push(1, "Identify the candidate backing index", "source", [
    {
      notes: [
        "List the data stream and every backing index it owns.",
        "Skip the current write index (the newest generation) and anything already mounted on the target.",
      ],
      command: `GET _data_stream/${n.dataStream}`,
    },
    {
      notes: [
        "Check the lifecycle state of the candidate index.",
        'Expected: "phase": "cold" or "frozen", with "action": "complete".',
        "Use the on-disk name here, which may carry a partial- or restored- prefix.",
      ],
      command: `GET ${n.sourceIndex}/_ilm/explain`,
    },
    {
      notes: [
        "Confirm the index is already backed by a searchable snapshot.",
        'Expected: "index.store.type": "searchable_snapshot".',
      ],
      command: `GET ${n.backingIndex}/_settings?filter_path=*.settings.index.store.type`,
    },
  ]);

  // Step 2
  push(2, "Resolve the SUCCESS snapshot", "source", [
    {
      notes: [
        "List the most recent snapshots in the repository.",
        "Prefer a dedicated single-index snapshot when one exists.",
      ],
      command: `GET _snapshot/${n.sourceRepo}/_all?size=10&sort=start_time&order=desc`,
    },
    {
      notes: [
        "Large repositories: page with from_sort_value and raise master_timeout if the call times out.",
        "from_sort_value is an epoch value in milliseconds.",
      ],
      command: `GET _snapshot/${n.sourceRepo}/_all?sort=start_time&from_sort_value=0&master_timeout=300s`,
    },
    {
      notes: [
        "Verify the snapshot you picked.",
        `Expected: "state": "SUCCESS" and ${n.backingIndex} listed under "indices".`,
      ],
      command: `GET _snapshot/${n.sourceRepo}/${n.snapshot}`,
    },
  ]);

  // Step 3
  const preflight: Block[] = [
    {
      notes: ["3a. Confirm the data stream exists on the target."],
      command: `GET _data_stream/${n.dataStream}`,
    },
  ];
  if (s.createDataStreamIfMissing) {
    preflight.push({
      notes: ["Run only if the data stream is missing."],
      command: `PUT _data_stream/${n.dataStream}`,
    });
  }
  preflight.push(
    {
      notes: [
        "3b. Confirm the snapshot repository is registered and reachable.",
        "This should point at the same object store as the source repository, ideally read-only.",
      ],
      command: `GET _snapshot/${n.targetRepo}\nPOST _snapshot/${n.targetRepo}/_verify`,
    },
    {
      notes: ["3c. Confirm the delete-only lifecycle policy for restored indices exists."],
      command: `GET _ilm/policy/${n.policy}`,
    }
  );
  if (s.includePolicyCreation) {
    preflight.push({
      notes: [
        "Create it once per source lifecycle policy, on the target cluster only.",
        s.deleteSearchableSnapshot
          ? "delete_searchable_snapshot is true, so deleting the index also deletes the underlying snapshot."
          : "delete_searchable_snapshot stays false so the underlying snapshot survives index deletion.",
      ],
      command: `PUT _ilm/policy/${n.policy}\n${json(buildPolicyBody(s))}`,
    });
  }
  preflight.push(
    {
      notes: [
        "3d. Confirm the index is not already mounted here.",
        "If it exists and is attached to the data stream, stop: the index is already migrated.",
      ],
      command: `GET _cat/indices/${n.mountedIndex}?v`,
    },
    {
      notes: [
        "3e. Confirm the snapshot is visible from this cluster.",
        `Expected: "state": "SUCCESS" and ${n.backingIndex} listed under "indices".`,
      ],
      command: `GET _snapshot/${n.targetRepo}/${n.snapshot}`,
    }
  );
  push(3, "Pre-flight checks", "target", preflight);

  // Step 4
  const mountQuery = [
    s.waitForCompletion ? "wait_for_completion=true" : null,
    `storage=${s.mountStorage}`,
  ]
    .filter(Boolean)
    .join("&");

  const mountBlocks: Block[] = [
    {
      notes: [
        s.mountStorage === "shared_cache"
          ? "Partial mount: shard data stays in the repository and is cached on demand (frozen tier)."
          : "Full mount: shard data is fully copied onto local storage (cold tier).",
        `Expected: "index": { "id": "${n.mountedIndex}" } with successful shards matching total shards.`,
      ],
      command: `POST _snapshot/${n.targetRepo}/${n.snapshot}/_mount?${mountQuery}\n${json(buildMountBody(s))}`,
    },
  ];
  if (s.reapplyIlm) {
    mountBlocks.push({
      notes: [
        "The mount can carry the source lifecycle policy over.",
        "Remove it and re-apply the restored policy so the index runs the delete-only lifecycle.",
      ],
      command:
        `POST ${n.mountedIndex}/_ilm/remove\n\n` +
        `PUT ${n.mountedIndex}/_settings\n${json({ "index.lifecycle.name": n.policy })}`,
    });
  }
  push(4, "Mount the index and set its lifecycle policy", "target", mountBlocks);

  // Step 5
  push(5, "Verify mount health", "target", [
    {
      notes: ["Expected: health green."],
      command: `GET _cat/indices/${n.mountedIndex}?v&h=health,status,index,store.size,rep`,
    },
    {
      notes: [
        "Verify the searchable snapshot linkage.",
        "Expected: index.store.snapshot.repository, .snapshot_name and .index_name are all present.",
      ],
      command: `GET ${n.mountedIndex}/_settings?filter_path=**.store.snapshot**`,
    },
    {
      notes:
        s.mountStorage === "shared_cache"
          ? ["Partial mounts report a minimal local store size, which is expected."]
          : ["A full mount reports a local store size close to the original index size."],
      command: `GET ${n.mountedIndex}/_stats/store?filter_path=indices.*.total.store`,
    },
  ]);

  // Step 6
  if (s.attachToDataStream) {
    const attach: Block[] = [
      {
        notes: ["Confirm the data stream exists before attaching."],
        command: `GET _data_stream/${n.dataStream}`,
      },
    ];
    if (s.createDataStreamIfMissing) {
      attach.push({
        notes: ["Run only if the data stream is missing."],
        command: `PUT _data_stream/${n.dataStream}`,
      });
    }
    attach.push(
      {
        notes: ["Attach the mounted index as a backing index."],
        command:
          `POST _data_stream/_modify\n` +
          json({
            actions: [
              {
                add_backing_index: {
                  data_stream: n.dataStream,
                  index: n.mountedIndex,
                },
              },
            ],
          }),
      },
      {
        notes: [`Confirm ${n.mountedIndex} now appears under indices[].index_name.`],
        command: `GET _data_stream/${n.dataStream}`,
      }
    );
    push(6, "Attach the mount to the data stream", "target", attach);
  }

  // Step 7
  push(7, "Confirm lifecycle policy and no errors", "target", [
    {
      notes: [
        `Expected: "policy": "${n.policy}".`,
        'Expected: "phase": "hot" with empty actions, which is normal for a delete-only policy.',
        "Expected: no failed step and no repository conversion errors.",
      ],
      command:
        `GET ${n.mountedIndex}/_ilm/explain\n\n` +
        `GET ${n.mountedIndex}/_ilm/explain?only_errors=true`,
    },
  ]);

  // Step 8
  if (s.verifyCounts) {
    push(8, "Validate document count parity", "both", [
      {
        notes: [`Run on ${n.sourceLabel}.`],
        command: `GET ${n.sourceIndex}/_count`,
      },
      {
        notes: [
          `Run on ${n.targetLabel}.`,
          "Counts should match. Allow a brief lag while the mount initializes.",
        ],
        command: `GET ${n.mountedIndex}/_count`,
      },
      {
        notes: [`Optional: query the data stream and scope the search to the mounted index.`],
        command:
          `POST ${n.dataStream}/_search\n` +
          json({
            size: 0,
            query: {
              bool: {
                filter: [{ term: { _index: n.mountedIndex } }],
              },
            },
          }),
      },
    ]);
  }

  return steps;
}

export function clusterLabel(step: MigrationStep, s: MigrationState): string {
  const n = resolveNames(s);
  if (step.cluster === "source") return n.sourceLabel;
  if (step.cluster === "target") return n.targetLabel;
  return `${n.sourceLabel} and ${n.targetLabel}`;
}

export function renderStep(step: MigrationStep, s: MigrationState): string {
  const header = `# Step ${step.id}: ${step.title}\n# Cluster: ${clusterLabel(step, s)}`;
  return `${header}\n\n${step.body}`;
}

export function generateRunbook(s: MigrationState, stepId: number | "all"): string {
  const steps = generateSteps(s);
  if (stepId !== "all") {
    const step = steps.find((st) => st.id === stepId);
    return step ? renderStep(step, s) : "";
  }
  return steps.map((step) => renderStep(step, s)).join("\n\n" + "#".repeat(60) + "\n\n");
}

export interface ValidationIssue {
  severity: "warning" | "info";
  message: string;
}

export function validate(s: MigrationState): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const backing = s.backingIndex.trim();
  const dataStream = s.dataStream.trim();

  if (backing && !backing.startsWith(".ds-")) {
    issues.push({
      severity: "info",
      message:
        "Backing index names normally start with .ds-. Enter the canonical name without any partial- or restored- prefix.",
    });
  }

  if (backing && dataStream && !backing.includes(dataStream)) {
    issues.push({
      severity: "warning",
      message: `The backing index name does not contain the data stream name "${dataStream}". Confirm the two belong together.`,
    });
  }

  if (s.renameEnabled && s.renamePrefix.trim() === "") {
    issues.push({
      severity: "warning",
      message: "Rename is enabled but the prefix is empty, so the mounted index keeps its original name.",
    });
  }

  if (!s.renameEnabled) {
    issues.push({
      severity: "info",
      message:
        "The mount keeps the original index name. Make sure no index with that name already exists on the target cluster.",
    });
  }

  if (s.deleteSearchableSnapshot) {
    issues.push({
      severity: "warning",
      message:
        "delete_searchable_snapshot is true. Deleting the mounted index will also delete the underlying snapshot, which the source cluster may still depend on.",
    });
  }

  if (s.mountStorage === "full_copy") {
    issues.push({
      severity: "info",
      message: "full_copy caches every shard on local storage. Confirm the target tier has room for the full index.",
    });
  }

  if (!s.ilmPolicyName.trim()) {
    issues.push({
      severity: "warning",
      message: "No lifecycle policy name set, so index.lifecycle.name is left out of the mount request.",
    });
  }

  if (s.extraIndexSettings.trim()) {
    try {
      const parsed: unknown = JSON.parse(s.extraIndexSettings);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        issues.push({ severity: "warning", message: "Extra index settings must be a JSON object." });
      }
    } catch {
      issues.push({ severity: "warning", message: "Extra index settings are not valid JSON and were skipped." });
    }
  }

  return issues;
}
