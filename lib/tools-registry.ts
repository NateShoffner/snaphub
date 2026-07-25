export type ToolCategory = "indexing" | "search" | "mapping" | "cluster" | "utilities";

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  href: string;
  tags: string[];
  icon: string;
  badge?: string;
}

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  indexing: "Indexing",
  search: "Search",
  mapping: "Mapping",
  cluster: "Cluster",
  utilities: "Utilities",
};

export const CATEGORY_DESCRIPTIONS: Record<ToolCategory, string> = {
  indexing: "Tools for creating, transforming, and managing indexed data.",
  search: "Query builders, analyzers, and search request utilities.",
  mapping: "Inspect, compare, and generate index mappings.",
  cluster: "Helpers for cluster health, allocation, and configuration.",
  utilities: "General-purpose tools that support day-to-day ES workflows.",
};

export const tools: ToolDefinition[] = [
  {
    id: "date-math",
    name: "Date Math Calculator",
    description:
      "Evaluate Elasticsearch date math expressions and see resolved timestamps with a step-by-step breakdown.",
    category: "utilities",
    href: "/tools/date-math",
    tags: ["date", "date math", "range query", "timestamps"],
    icon: "CalendarMonth",
  },
  {
    id: "base64",
    name: "Base64 Encoder / Decoder",
    description:
      "Encode plain text to base64 or decode base64 back to text, with URL-safe variant support.",
    category: "utilities",
    href: "/tools/base64",
    tags: ["base64", "encode", "decode", "url-safe", "encoding"],
    icon: "EnhancedEncryption",
  },
  {
    id: "json-ndjson",
    name: "JSON / NDJSON Converter",
    description:
      "Convert between JSON arrays and NDJSON (newline-delimited JSON) in either direction.",
    category: "utilities",
    href: "/tools/json-ndjson",
    tags: ["json", "ndjson", "newline-delimited", "convert", "bulk"],
    icon: "CompareArrows",
  },
  {
    id: "hits-to-bulk",
    name: "Hits to Bulk Index",
    description:
      "Convert Elasticsearch search response hits into ready-to-run bulk API commands.",
    category: "indexing",
    href: "/tools/hits-to-bulk",
    tags: ["bulk", "indexing", "reindex", "search response"],
    icon: "UploadFile",
  },
  {
    id: "search-template",
    name: "Search Template Builder",
    description:
      "Write Mustache search templates, supply params, and preview the rendered query or ready-to-run API calls.",
    category: "search",
    href: "/tools/search-template",
    tags: ["mustache", "search template", "template", "params", "query", "scripted"],
    icon: "FindReplace",
  },
  {
    id: "ilm-visualizer",
    name: "ILM Policy Visualizer",
    description:
      "Paste an ILM policy and see its phases, transition ages, and actions as a visual lifecycle flow.",
    category: "cluster",
    href: "/tools/ilm-visualizer",
    tags: ["ilm", "lifecycle", "policy", "hot", "warm", "cold", "rollover"],
    icon: "Timeline",
  },
  {
    id: "ilm-builder",
    name: "ILM Policy Builder",
    description:
      "Drag and drop phases onto a timeline, configure their actions, and generate a ready-to-run PUT _ilm/policy request.",
    category: "cluster",
    href: "/tools/ilm-builder",
    tags: ["ilm", "lifecycle", "policy", "builder", "hot", "warm", "cold", "rollover"],
    icon: "Construction",
  },
  {
    id: "reindex-builder",
    name: "Reindex Builder",
    description:
      "Compose a POST _reindex request with source, destination, query, script, and all options.",
    category: "indexing",
    href: "/tools/reindex-builder",
    tags: ["reindex", "migration", "source", "dest", "script", "painless", "remote"],
    icon: "SyncAlt",
  },
  {
    id: "snapshot-builder",
    name: "Snapshot API Builder",
    description:
      "Compose snapshot and repository management requests -- create, restore, delete -- and get ready-to-run API calls.",
    category: "cluster",
    href: "/tools/snapshot-builder",
    tags: ["snapshot", "backup", "restore", "repository", "slm", "s3", "gcs", "azure"],
    icon: "CloudUpload",
  },
  {
    id: "ss-migration",
    name: "Searchable Snapshot Migration Planner",
    description:
      "Generate a step-by-step runbook to move a data stream backing index to another cluster by mounting its searchable snapshot.",
    category: "cluster",
    href: "/tools/ss-migration",
    tags: [
      "searchable snapshot",
      "mount",
      "data stream",
      "backing index",
      "migration",
      "frozen",
      "cold",
      "ilm",
      "runbook",
    ],
    icon: "CloudSync",
  },
  {
    id: "template-priority",
    name: "Template Priority Resolver",
    description:
      "Paste multiple index templates, enter an index name, and see which template wins based on priority and pattern matching.",
    category: "cluster",
    href: "/tools/template-priority",
    tags: ["template", "index template", "priority", "composable", "component", "pattern"],
    icon: "FilterList",
  },
  {
    id: "grok-builder",
    name: "Grok Pattern Builder",
    description:
      "Write and test Grok patterns against sample log lines. Named captures are shown as extracted fields. Includes the full built-in pattern reference.",
    category: "utilities",
    href: "/tools/grok-builder",
    tags: ["grok", "logstash", "ingest", "pattern", "log", "parse", "regex"],
    icon: "AccountTree",
  },
  {
    id: "index-pattern",
    name: "Index Name Pattern Tester",
    description:
      "Test whether index names match Elasticsearch wildcard patterns and multi-index expressions. Supports *, ?, exclusions, and comma-separated lists.",
    category: "utilities",
    href: "/tools/index-pattern",
    tags: ["index", "pattern", "wildcard", "glob", "multi-index", "data stream", "filter"],
    icon: "FilterAlt",
  },
];

export function getToolsByCategory(): Map<ToolCategory, ToolDefinition[]> {
  const map = new Map<ToolCategory, ToolDefinition[]>();
  for (const tool of tools) {
    const group = map.get(tool.category) ?? [];
    group.push(tool);
    map.set(tool.category, group);
  }
  return map;
}
