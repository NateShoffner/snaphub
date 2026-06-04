export type Direction = "to-ndjson" | "to-json";

export interface ConvertResult {
  output: string;
  count: number;
  error?: string;
}

export function convertJsonNdjson(input: string, direction: Direction): ConvertResult {
  const trimmed = input.trim();
  if (!trimmed) return { output: "", count: 0, error: "Input is empty." };

  if (direction === "to-ndjson") {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return { output: "", count: 0, error: "Invalid JSON. Input must be a valid JSON array or object." };
    }

    if (Array.isArray(parsed)) {
      const lines = (parsed as unknown[]).map((item) => JSON.stringify(item));
      return { output: lines.join("\n"), count: lines.length };
    }

    return { output: JSON.stringify(parsed), count: 1 };
  } else {
    const lines = trimmed.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
    const items: unknown[] = [];

    for (let i = 0; i < lines.length; i++) {
      try {
        items.push(JSON.parse(lines[i]));
      } catch {
        return { output: "", count: 0, error: `Line ${i + 1} is not valid JSON.` };
      }
    }

    return { output: JSON.stringify(items, null, 2), count: items.length };
  }
}
