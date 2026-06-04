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
    icon: "Schedule",
  },
  {
    id: "base64",
    name: "Base64 Encoder / Decoder",
    description:
      "Encode plain text to base64 or decode base64 back to text, with URL-safe variant support.",
    category: "utilities",
    href: "/tools/base64",
    tags: ["base64", "encode", "decode", "url-safe", "encoding"],
    icon: "Code",
  },
  {
    id: "json-ndjson",
    name: "JSON / NDJSON Converter",
    description:
      "Convert between JSON arrays and NDJSON (newline-delimited JSON) in either direction.",
    category: "utilities",
    href: "/tools/json-ndjson",
    tags: ["json", "ndjson", "newline-delimited", "convert", "bulk"],
    icon: "SwapHoriz",
  },
  {
    id: "hits-to-bulk",
    name: "Hits to Bulk Index",
    description:
      "Convert Elasticsearch search response hits into ready-to-run bulk API commands.",
    category: "indexing",
    href: "/tools/hits-to-bulk",
    tags: ["bulk", "indexing", "reindex", "search response"],
    icon: "DataObject",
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
