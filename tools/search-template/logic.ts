import Mustache from "mustache";

// ES templates are rendered into JSON - HTML escaping breaks string values
Mustache.escape = (text: string) => text;

export interface RenderResult {
  rendered: string;
  isValidJson: boolean;
}

export interface RenderError {
  error: string;
}

export type RenderOutcome =
  | ({ ok: true } & RenderResult)
  | ({ ok: false } & RenderError);

export function renderTemplate(
  template: string,
  paramsStr: string
): RenderOutcome {
  if (!template.trim()) return { ok: false, error: "Template is empty." };

  let params: Record<string, unknown>;
  try {
    const trimmed = paramsStr.trim();
    params = trimmed ? (JSON.parse(trimmed) as Record<string, unknown>) : {};
  } catch {
    return { ok: false, error: "Params is not valid JSON." };
  }

  let rendered: string;
  try {
    rendered = Mustache.render(template, params);
  } catch (e) {
    return {
      ok: false,
      error: `Render error: ${e instanceof Error ? e.message : String(e)}`,
    };
  }

  let isValidJson = false;
  try {
    rendered = JSON.stringify(JSON.parse(rendered), null, 2);
    isValidJson = true;
  } catch {
    // leave as-is
  }

  return { ok: true, rendered, isValidJson };
}

export function buildPutScriptRequest(name: string, template: string): string {
  const id = name.trim() || "my-template";
  return (
    `PUT _scripts/${id}\n` +
    JSON.stringify({ script: { lang: "mustache", source: template } }, null, 2)
  );
}

export function buildInlineSearchRequest(
  index: string,
  template: string,
  paramsStr: string
): string {
  const idx = index.trim() || "<index>";
  let params: unknown;
  try {
    params = JSON.parse(paramsStr.trim() || "{}");
  } catch {
    params = {};
  }
  return (
    `POST ${idx}/_search/template\n` +
    JSON.stringify({ source: template, params }, null, 2)
  );
}

export function buildStoredSearchRequest(
  name: string,
  index: string,
  paramsStr: string
): string {
  const id = name.trim() || "my-template";
  const idx = index.trim() || "<index>";
  let params: unknown;
  try {
    params = JSON.parse(paramsStr.trim() || "{}");
  } catch {
    params = {};
  }
  return (
    `POST ${idx}/_search/template\n` +
    JSON.stringify({ id, params }, null, 2)
  );
}
