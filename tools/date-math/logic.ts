export type TimeUnit = "y" | "M" | "w" | "d" | "h" | "m" | "s" | "ms";

export const UNIT_LABELS: Record<TimeUnit, string> = {
  y: "year",
  M: "month",
  w: "week",
  d: "day",
  h: "hour",
  m: "minute",
  s: "second",
  ms: "millisecond",
};

export type Op =
  | { kind: "add" | "subtract"; amount: number; unit: TimeUnit }
  | { kind: "round"; unit: TimeUnit };

export interface Step {
  op: string;
  result: Date;
}

export interface ParseResult {
  anchor: Date;
  steps: Step[];
  result: Date;
}

export interface ParseError {
  error: string;
}

// Ordered so longer tokens match first (ms before m)
const UNITS_RE = "(y|M|w|d|h|ms|m|s)";
const OP_RE = new RegExp(`([+\\-])(\\d+)${UNITS_RE}|\\/${UNITS_RE}`, "g");

function parseMathOps(math: string): Op[] | string {
  const ops: Op[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  OP_RE.lastIndex = 0;

  while ((match = OP_RE.exec(math)) !== null) {
    if (match.index !== lastIndex) {
      return `Unexpected characters near "${math.slice(lastIndex, match.index)}"`;
    }
    lastIndex = OP_RE.lastIndex;

    if (match[1]) {
      // +/- operation
      ops.push({
        kind: match[1] === "+" ? "add" : "subtract",
        amount: parseInt(match[2], 10),
        unit: match[3] as TimeUnit,
      });
    } else {
      // rounding
      ops.push({ kind: "round", unit: match[4] as TimeUnit });
    }
  }

  if (lastIndex !== math.length) {
    return `Unexpected characters near "${math.slice(lastIndex)}"`;
  }

  return ops;
}

function addUnit(d: Date, amount: number, unit: TimeUnit): Date {
  const r = new Date(d);
  switch (unit) {
    case "y":  r.setUTCFullYear(r.getUTCFullYear() + amount); break;
    case "M":  r.setUTCMonth(r.getUTCMonth() + amount); break;
    case "w":  r.setUTCDate(r.getUTCDate() + amount * 7); break;
    case "d":  r.setUTCDate(r.getUTCDate() + amount); break;
    case "h":  r.setTime(r.getTime() + amount * 3_600_000); break;
    case "m":  r.setTime(r.getTime() + amount * 60_000); break;
    case "s":  r.setTime(r.getTime() + amount * 1_000); break;
    case "ms": r.setTime(r.getTime() + amount); break;
  }
  return r;
}

function roundDown(d: Date, unit: TimeUnit): Date {
  switch (unit) {
    case "y":
      return new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    case "M":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
    case "w": {
      const day = d.getUTCDay();
      const daysToMonday = day === 0 ? 6 : day - 1;
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - daysToMonday));
    }
    case "d":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    case "h":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours()));
    case "m":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()));
    case "s":
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()));
    case "ms":
    case "w":
      return new Date(d);
  }
}

function describeOp(op: Op): string {
  if (op.kind === "round") return `/${op.unit}  (round down to ${UNIT_LABELS[op.unit]})`;
  const sign = op.kind === "add" ? "+" : "−";
  return `${sign}${op.amount}${op.unit}  (${op.kind} ${op.amount} ${UNIT_LABELS[op.unit]}${op.amount !== 1 ? "s" : ""})`;
}

export function evaluateDateMath(
  expr: string,
  now: Date = new Date()
): ParseResult | ParseError {
  const trimmed = expr.trim();
  if (!trimmed) return { error: "Enter a date math expression." };

  let anchor: Date;
  let mathExpr: string;

  if (trimmed.toLowerCase().startsWith("now")) {
    anchor = new Date(now);
    mathExpr = trimmed.slice(3);
  } else {
    const sepIdx = trimmed.indexOf("||");
    const anchorStr = sepIdx === -1 ? trimmed : trimmed.slice(0, sepIdx);
    mathExpr = sepIdx === -1 ? "" : trimmed.slice(sepIdx + 2);

    const parsed = Date.parse(anchorStr);
    if (isNaN(parsed)) {
      return { error: `Cannot parse anchor date: "${anchorStr}". Use ISO 8601 (e.g. 2024-01-15T10:00:00Z) or "now".` };
    }
    anchor = new Date(parsed);
  }

  if (mathExpr && !mathExpr.match(/^[+\-\/]/)) {
    return { error: `Math expression must start with +, -, or /. Got: "${mathExpr}"` };
  }

  const ops = parseMathOps(mathExpr);
  if (typeof ops === "string") return { error: ops };

  const steps: Step[] = [{ op: "anchor", result: new Date(anchor) }];
  let current = new Date(anchor);

  for (const op of ops) {
    if (op.kind === "round") {
      current = roundDown(current, op.unit);
    } else {
      const amount = op.kind === "add" ? op.amount : -op.amount;
      current = addUnit(current, amount, op.unit);
    }
    steps.push({ op: describeOp(op), result: new Date(current) });
  }

  return { anchor, steps, result: current };
}

export function formatUTC(d: Date): string {
  return d.toISOString().replace("T", " ").replace(/\.000Z$/, "Z").replace(/Z$/, " UTC");
}

export function formatEpoch(d: Date): string {
  return String(d.getTime());
}

export function formatRFC(d: Date): string {
  return d.toUTCString();
}

export const COMMON_EXPRESSIONS: { label: string; expr: string; description: string }[] = [
  { label: "now",         expr: "now",         description: "Current time" },
  { label: "now/d",       expr: "now/d",       description: "Start of today (UTC midnight)" },
  { label: "now-1d/d",    expr: "now-1d/d",    description: "Start of yesterday" },
  { label: "now+1d/d",    expr: "now+1d/d",    description: "Start of tomorrow" },
  { label: "now/w",       expr: "now/w",       description: "Start of this week (Monday)" },
  { label: "now/M",       expr: "now/M",       description: "Start of this month" },
  { label: "now-1M/M",    expr: "now-1M/M",    description: "Start of last month" },
  { label: "now/y",       expr: "now/y",       description: "Start of this year" },
  { label: "now-15m",     expr: "now-15m",     description: "15 minutes ago" },
  { label: "now-1h",      expr: "now-1h",      description: "1 hour ago" },
  { label: "now-24h",     expr: "now-24h",     description: "24 hours ago" },
  { label: "now-7d/d",    expr: "now-7d/d",    description: "7 days ago, start of day" },
];
