export interface ReindexState {
  // Source
  sourceIndex: string;
  sourceQuery: string;
  batchSize: string;
  sourceIncludes: string;
  sourceExcludes: string;
  // Remote
  remoteEnabled: boolean;
  remoteHost: string;
  remoteUsername: string;
  remotePassword: string;
  remoteSocketTimeout: string;
  // Destination
  destIndex: string;
  opType: "index" | "create";
  pipeline: string;
  versionType: string;
  routing: string;
  // Options
  conflicts: "abort" | "proceed";
  maxDocs: string;
  slices: string;
  scroll: string;
  waitForCompletion: boolean;
  requestsPerSecond: string;
  // Script
  scriptEnabled: boolean;
  script: string;
}

export const INITIAL_STATE: ReindexState = {
  sourceIndex: "",
  sourceQuery: "",
  batchSize: "",
  sourceIncludes: "",
  sourceExcludes: "",
  remoteEnabled: false,
  remoteHost: "",
  remoteUsername: "",
  remotePassword: "",
  remoteSocketTimeout: "",
  destIndex: "",
  opType: "index",
  pipeline: "",
  versionType: "",
  routing: "",
  conflicts: "abort",
  maxDocs: "",
  slices: "",
  scroll: "",
  waitForCompletion: true,
  requestsPerSecond: "",
  scriptEnabled: false,
  script: 'ctx._source.remove("unwanted_field");',
};

export function generateRequest(s: ReindexState): string {
  const body: Record<string, unknown> = {};

  if (s.conflicts === "proceed") body.conflicts = "proceed";

  const maxDocs = parseInt(s.maxDocs, 10);
  if (!isNaN(maxDocs) && s.maxDocs) body.max_docs = maxDocs;

  // Source
  const source: Record<string, unknown> = {};

  if (s.sourceIndex) {
    const indices = s.sourceIndex.split(",").map((v) => v.trim()).filter(Boolean);
    source.index = indices.length === 1 ? indices[0] : indices;
  }

  if (s.remoteEnabled && s.remoteHost) {
    const remote: Record<string, string> = { host: s.remoteHost };
    if (s.remoteUsername) remote.username = s.remoteUsername;
    if (s.remotePassword) remote.password = s.remotePassword;
    if (s.remoteSocketTimeout) remote.socket_timeout = s.remoteSocketTimeout;
    source.remote = remote;
  }

  if (s.sourceQuery.trim()) {
    try {
      source.query = JSON.parse(s.sourceQuery);
    } catch {
      source.query = "__invalid_json__";
    }
  }

  const batchSize = parseInt(s.batchSize, 10);
  if (!isNaN(batchSize) && s.batchSize) source.size = batchSize;

  const includes = s.sourceIncludes.split(",").map((v) => v.trim()).filter(Boolean);
  const excludes = s.sourceExcludes.split(",").map((v) => v.trim()).filter(Boolean);
  if (includes.length || excludes.length) {
    const filter: Record<string, string[]> = {};
    if (includes.length) filter.includes = includes;
    if (excludes.length) filter.excludes = excludes;
    source._source = filter;
  }

  body.source = source;

  // Dest
  const dest: Record<string, unknown> = {};
  if (s.destIndex) dest.index = s.destIndex;
  if (s.opType === "create") dest.op_type = "create";
  if (s.pipeline) dest.pipeline = s.pipeline;
  if (s.versionType) dest.version_type = s.versionType;
  if (s.routing) dest.routing = s.routing;
  body.dest = dest;

  // Script
  if (s.scriptEnabled && s.script.trim()) {
    body.script = { source: s.script, lang: "painless" };
  }

  // Slices
  if (s.slices.trim()) {
    const n = parseInt(s.slices, 10);
    body.slices = isNaN(n) ? s.slices : n;
  }

  if (s.scroll) body.scroll = s.scroll;

  // Query params
  const params: string[] = [];
  if (!s.waitForCompletion) params.push("wait_for_completion=false");
  const rps = parseFloat(s.requestsPerSecond);
  if (!isNaN(rps) && s.requestsPerSecond) params.push(`requests_per_second=${rps}`);

  const qs = params.length ? `?${params.join("&")}` : "";
  let out = `POST _reindex${qs}\n` + JSON.stringify(body, null, 2);

  if (!s.waitForCompletion) {
    out += "\n\n// Poll for completion:\n// GET _tasks/<task_id>";
  }

  return out;
}

export const VERSION_TYPE_OPTIONS = [
  { value: "", label: "Default (internal)" },
  { value: "internal", label: "internal" },
  { value: "external", label: "external" },
  { value: "external_gte", label: "external_gte" },
  { value: "force", label: "force" },
];
