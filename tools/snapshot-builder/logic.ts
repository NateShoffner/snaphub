export type SnapshotOperation =
  | "create-repo"
  | "get-repo"
  | "delete-repo"
  | "create-snapshot"
  | "get-snapshot"
  | "restore"
  | "delete-snapshot"
  | "slm-create-policy"
  | "slm-get-policy"
  | "slm-execute";

export type RepoType = "fs" | "s3" | "gcs" | "azure" | "hdfs" | "url";

export interface SnapshotState {
  operation: SnapshotOperation;

  // Repository fields
  repoName: string;
  repoType: RepoType;
  // fs
  fsLocation: string;
  fsCompress: boolean;
  fsChunkSize: string;
  fsReadOnly: boolean;
  // s3
  s3Bucket: string;
  s3BasePath: string;
  s3Region: string;
  s3ServerSideEncryption: boolean;
  // gcs
  gcsBucket: string;
  gcsBasePath: string;
  // azure
  azureContainer: string;
  azureBasePath: string;
  // url
  urlValue: string;

  // Snapshot fields
  snapshotName: string;
  indices: string;
  includeGlobalState: boolean;
  partial: boolean;
  waitForCompletion: boolean;
  ignoreUnavailable: boolean;
  featureStates: string;

  // Restore fields
  renamePattern: string;
  renameReplacement: string;
  restoreGlobalState: boolean;
  indexSettings: string;
  ignoreIndexSettings: string;

  // SLM policy fields
  policyName: string;
  policySchedule: string;
  policySnapshotName: string;
  policyRepository: string;
  policyIndices: string;
  policyExpireAfter: string;
  policyMinCount: string;
  policyMaxCount: string;
}

export const INITIAL_STATE: SnapshotState = {
  operation: "create-snapshot",
  repoName: "my_backup",
  repoType: "s3",
  fsLocation: "/mnt/backups",
  fsCompress: true,
  fsChunkSize: "",
  fsReadOnly: false,
  s3Bucket: "my-es-snapshots",
  s3BasePath: "snapshots/",
  s3Region: "",
  s3ServerSideEncryption: false,
  gcsBucket: "my-es-snapshots",
  gcsBasePath: "snapshots/",
  azureContainer: "my-es-snapshots",
  azureBasePath: "",
  urlValue: "https://s3.amazonaws.com/my-bucket/snapshots/",
  snapshotName: "snapshot_1",
  indices: "",
  includeGlobalState: false,
  partial: false,
  waitForCompletion: true,
  ignoreUnavailable: false,
  featureStates: "",
  renamePattern: "(.+)",
  renameReplacement: "restored_$1",
  restoreGlobalState: false,
  indexSettings: "",
  ignoreIndexSettings: "",
  policyName: "nightly-snapshots",
  policySchedule: "0 30 1 * * ?",
  policySnapshotName: "<nightly-snap-{now/d}>",
  policyRepository: "my_backup",
  policyIndices: "logs-*",
  policyExpireAfter: "30d",
  policyMinCount: "5",
  policyMaxCount: "50",
};

function buildRepoSettings(s: SnapshotState): Record<string, unknown> {
  switch (s.repoType) {
    case "fs": {
      const settings: Record<string, unknown> = { location: s.fsLocation };
      if (!s.fsCompress) settings.compress = false;
      if (s.fsChunkSize) settings.chunk_size = s.fsChunkSize;
      if (s.fsReadOnly) settings.readonly = true;
      return settings;
    }
    case "s3": {
      const settings: Record<string, unknown> = { bucket: s.s3Bucket };
      if (s.s3BasePath) settings.base_path = s.s3BasePath;
      if (s.s3Region) settings.region = s.s3Region;
      if (s.s3ServerSideEncryption) settings.server_side_encryption = true;
      return settings;
    }
    case "gcs": {
      const settings: Record<string, unknown> = { bucket: s.gcsBucket };
      if (s.gcsBasePath) settings.base_path = s.gcsBasePath;
      return settings;
    }
    case "azure": {
      const settings: Record<string, unknown> = { container: s.azureContainer };
      if (s.azureBasePath) settings.base_path = s.azureBasePath;
      return settings;
    }
    case "url":
      return { url: s.urlValue };
    case "hdfs":
      return { uri: "hdfs://namenode:8020", path: "/elasticsearch/snapshots" };
    default:
      return {};
  }
}

export function generateRequest(s: SnapshotState): string {
  switch (s.operation) {
    case "create-repo": {
      const body: Record<string, unknown> = {
        type: s.repoType,
        settings: buildRepoSettings(s),
      };
      return `PUT _snapshot/${s.repoName || "my_backup"}\n` + JSON.stringify(body, null, 2);
    }

    case "get-repo": {
      if (s.repoName) return `GET _snapshot/${s.repoName}`;
      return `GET _snapshot/_all`;
    }

    case "delete-repo":
      return `DELETE _snapshot/${s.repoName || "my_backup"}`;

    case "create-snapshot": {
      const body: Record<string, unknown> = {};
      if (s.indices) {
        const list = s.indices.split(",").map((v) => v.trim()).filter(Boolean);
        body.indices = list.length === 1 ? list[0] : list;
      }
      if (s.includeGlobalState) body.include_global_state = true;
      if (s.partial) body.partial = true;
      if (s.ignoreUnavailable) body.ignore_unavailable = true;
      if (s.featureStates) {
        body.feature_states = s.featureStates.split(",").map((v) => v.trim()).filter(Boolean);
      }
      const qs = s.waitForCompletion ? "" : "?wait_for_completion=false";
      const repo = s.repoName || "my_backup";
      const snap = s.snapshotName || "snapshot_1";
      return `PUT _snapshot/${repo}/${snap}${qs}\n` + JSON.stringify(body, null, 2);
    }

    case "get-snapshot": {
      const repo = s.repoName || "my_backup";
      const snap = s.snapshotName || "_all";
      return `GET _snapshot/${repo}/${snap}`;
    }

    case "delete-snapshot": {
      const repo = s.repoName || "my_backup";
      const snap = s.snapshotName || "snapshot_1";
      return `DELETE _snapshot/${repo}/${snap}`;
    }

    case "restore": {
      const body: Record<string, unknown> = {};
      if (s.indices) {
        const list = s.indices.split(",").map((v) => v.trim()).filter(Boolean);
        body.indices = list.length === 1 ? list[0] : list;
      }
      if (s.ignoreUnavailable) body.ignore_unavailable = true;
      if (s.renamePattern) body.rename_pattern = s.renamePattern;
      if (s.renameReplacement) body.rename_replacement = s.renameReplacement;
      if (s.restoreGlobalState) body.include_global_state = true;
      if (s.indexSettings.trim()) {
        try {
          body.index_settings = JSON.parse(s.indexSettings);
        } catch {
          body.index_settings = "__invalid_json__";
        }
      }
      if (s.ignoreIndexSettings) {
        body.ignore_index_settings = s.ignoreIndexSettings.split(",").map((v) => v.trim()).filter(Boolean);
      }
      const qs = s.waitForCompletion ? "" : "?wait_for_completion=false";
      const repo = s.repoName || "my_backup";
      const snap = s.snapshotName || "snapshot_1";
      return `POST _snapshot/${repo}/${snap}/_restore${qs}\n` + JSON.stringify(body, null, 2);
    }

    case "slm-create-policy": {
      const config: Record<string, unknown> = {};
      if (s.policyIndices) {
        config.indices = s.policyIndices.split(",").map((v) => v.trim()).filter(Boolean);
      }
      if (s.policyIndices === "") config.indices = ["*"];
      const retention: Record<string, unknown> = {};
      if (s.policyExpireAfter) retention.expire_after = s.policyExpireAfter;
      if (s.policyMinCount) retention.min_count = parseInt(s.policyMinCount, 10);
      if (s.policyMaxCount) retention.max_count = parseInt(s.policyMaxCount, 10);
      const body: Record<string, unknown> = {
        schedule: s.policySchedule,
        name: s.policySnapshotName || "<snap-{now/d}>",
        repository: s.policyRepository || s.repoName || "my_backup",
        config,
      };
      if (Object.keys(retention).length) body.retention = retention;
      return `PUT _slm/policy/${s.policyName || "nightly-snapshots"}\n` + JSON.stringify(body, null, 2);
    }

    case "slm-get-policy":
      return `GET _slm/policy/${s.policyName || "nightly-snapshots"}`;

    case "slm-execute":
      return `POST _slm/policy/${s.policyName || "nightly-snapshots"}/_execute`;

    default:
      return "";
  }
}

export const REPO_TYPE_OPTIONS: { value: RepoType; label: string }[] = [
  { value: "s3", label: "S3" },
  { value: "gcs", label: "Google Cloud Storage" },
  { value: "azure", label: "Azure Blob Storage" },
  { value: "fs", label: "Shared Filesystem (fs)" },
  { value: "url", label: "Read-only URL" },
  { value: "hdfs", label: "HDFS" },
];

export const OPERATION_OPTIONS: { value: SnapshotOperation; label: string; group: string }[] = [
  { value: "create-repo", label: "Create / Update Repository", group: "Repository" },
  { value: "get-repo", label: "Get Repository", group: "Repository" },
  { value: "delete-repo", label: "Delete Repository", group: "Repository" },
  { value: "create-snapshot", label: "Create Snapshot", group: "Snapshot" },
  { value: "get-snapshot", label: "Get Snapshot", group: "Snapshot" },
  { value: "delete-snapshot", label: "Delete Snapshot", group: "Snapshot" },
  { value: "restore", label: "Restore Snapshot", group: "Snapshot" },
  { value: "slm-create-policy", label: "Create SLM Policy", group: "SLM" },
  { value: "slm-get-policy", label: "Get SLM Policy", group: "SLM" },
  { value: "slm-execute", label: "Execute SLM Policy", group: "SLM" },
];
