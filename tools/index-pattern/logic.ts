export interface PatternResult {
  indexName: string;
  matched: boolean;
  matchedBy: string[];
  excludedBy: string[];
  hasDateMath: boolean;
}

export interface TestAllResult {
  results: PatternResult[];
  matchCount: number;
  total: number;
}

const DATE_MATH_RE = /^<.+>$/;

function globToRegex(glob: string): RegExp {
  const escaped = glob
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`);
}

function splitPattern(expression: string): string[] {
  return expression
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

export function testIndexName(indexName: string, patternExpression: string): PatternResult {
  const name = indexName.trim();
  const parts = splitPattern(patternExpression);

  const includes = parts.filter((p) => !p.startsWith("-"));
  const excludes = parts.filter((p) => p.startsWith("-")).map((p) => p.slice(1));

  const matchedBy: string[] = [];
  const excludedBy: string[] = [];
  let hasDateMath = false;

  for (const pat of includes) {
    if (DATE_MATH_RE.test(pat)) {
      hasDateMath = true;
      continue;
    }
    try {
      if (globToRegex(pat).test(name)) matchedBy.push(pat);
    } catch {
      // skip malformed
    }
  }

  for (const pat of excludes) {
    if (DATE_MATH_RE.test(pat)) {
      hasDateMath = true;
      continue;
    }
    try {
      if (globToRegex(pat).test(name)) excludedBy.push(pat);
    } catch {
      // skip malformed
    }
  }

  const matched = matchedBy.length > 0 && excludedBy.length === 0;

  return { indexName: name, matched, matchedBy, excludedBy, hasDateMath };
}

export function testAll(patternExpression: string, indexNamesRaw: string): TestAllResult {
  if (!patternExpression.trim() || !indexNamesRaw.trim()) {
    return { results: [], matchCount: 0, total: 0 };
  }

  const names = indexNamesRaw
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const results = names.map((n) => testIndexName(n, patternExpression));
  const matchCount = results.filter((r) => r.matched).length;

  return { results, matchCount, total: results.length };
}
