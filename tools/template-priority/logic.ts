export interface IndexTemplate {
  name: string;
  index_patterns: string[];
  priority?: number;
  composed_of?: string[];
  data_stream?: unknown;
}

export interface TemplateMatch {
  name: string;
  priority: number;
  matchedPatterns: string[];
  composedOf: string[];
  isDataStream: boolean;
  isWinner: boolean;
  hasTie: boolean;
}

export interface ResolveResult {
  matches: TemplateMatch[];
  noMatch: boolean;
  parseError: string | null;
  winner: TemplateMatch | null;
  ties: TemplateMatch[];
}

function globToRegex(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`, "i");
}

function matchesAnyPattern(indexName: string, patterns: string[]): string[] {
  return patterns.filter((p) => {
    try {
      return globToRegex(p).test(indexName);
    } catch {
      return false;
    }
  });
}

export function resolveTemplates(rawJson: string, indexName: string): ResolveResult {
  if (!rawJson.trim() || !indexName.trim()) {
    return { matches: [], noMatch: false, parseError: null, winner: null, ties: [] };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (e) {
    return {
      matches: [],
      noMatch: false,
      parseError: e instanceof Error ? e.message : "Invalid JSON",
      winner: null,
      ties: [],
    };
  }

  const templates: IndexTemplate[] = Array.isArray(parsed) ? parsed : [parsed];

  const matches: TemplateMatch[] = [];

  for (const t of templates) {
    if (!t.name || !Array.isArray(t.index_patterns)) continue;
    const matchedPatterns = matchesAnyPattern(indexName.trim(), t.index_patterns);
    if (matchedPatterns.length === 0) continue;
    matches.push({
      name: t.name,
      priority: t.priority ?? 0,
      matchedPatterns,
      composedOf: t.composed_of ?? [],
      isDataStream: t.data_stream !== undefined,
      isWinner: false,
      hasTie: false,
    });
  }

  // Sort by priority descending, then by name for stable ordering
  matches.sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name));

  if (matches.length === 0) {
    return { matches: [], noMatch: true, parseError: null, winner: null, ties: [] };
  }

  const topPriority = matches[0].priority;
  const topMatches = matches.filter((m) => m.priority === topPriority);
  const hasTie = topMatches.length > 1;

  for (const m of matches) {
    m.isWinner = m.priority === topPriority && !hasTie;
    m.hasTie = m.priority === topPriority && hasTie;
  }

  return {
    matches,
    noMatch: false,
    parseError: null,
    winner: hasTie ? null : matches[0],
    ties: hasTie ? topMatches : [],
  };
}

export const EXAMPLE_TEMPLATES = JSON.stringify(
  [
    {
      name: "logs-default",
      index_patterns: ["logs-*"],
      priority: 100,
      composed_of: ["logs-mappings", "logs-settings"],
    },
    {
      name: "logs-nginx",
      index_patterns: ["logs-nginx-*"],
      priority: 200,
      composed_of: ["logs-mappings", "logs-settings", "nginx-mappings"],
    },
    {
      name: "catch-all",
      index_patterns: ["*"],
      priority: 1,
    },
  ],
  null,
  2
);
