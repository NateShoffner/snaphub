export interface HitsToBulkOptions {
  reuseIndex: boolean;
  format: "json" | "devtools";
}

export interface ConvertResult {
  output: string;
  docCount: number;
  error?: string;
}

export function hitsToBulk(
  input: string,
  options: HitsToBulkOptions
): ConvertResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input.trim());
  } catch {
    return { output: "", docCount: 0, error: "Invalid JSON. Paste a valid Elasticsearch search response." };
  }

  const response = parsed as Record<string, unknown>;
  const hitsWrapper = response?.hits as Record<string, unknown> | undefined;
  const hits = hitsWrapper?.hits as Array<Record<string, unknown>> | undefined;

  if (!Array.isArray(hits) || hits.length === 0) {
    return {
      output: "",
      docCount: 0,
      error: "No hits found. Make sure the input contains a hits.hits array.",
    };
  }

  const lines: string[] = [];

  for (const hit of hits) {
    const action: Record<string, unknown> = {
      _id: hit._id,
    };

    if (options.reuseIndex && hit._index) {
      action._index = hit._index;
    }

    lines.push(JSON.stringify({ index: action }));
    lines.push(JSON.stringify(hit._source ?? {}));
  }

  const bulkBody = lines.join("\n");

  const output =
    options.format === "devtools"
      ? `POST _bulk\n${bulkBody}`
      : bulkBody;

  return { output, docCount: hits.length };
}
