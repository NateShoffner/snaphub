// Standard Grok patterns from logstash/patterns/grok-patterns
export const BUILTIN_PATTERNS: Record<string, string> = {
  USERNAME: "[a-zA-Z0-9._-]+",
  USER: "%{USERNAME}",
  EMAILLOCALPART: "[a-zA-Z][a-zA-Z0-9_.+-=:]+",
  EMAILADDRESS: "%{EMAILLOCALPART}@%{HOSTNAME}",
  INT: "(?:[+-]?(?:[0-9]+))",
  BASE10NUM: "(?:[+-]?(?:(?:[0-9]+(?:\\.[0-9]+)?)|(?:\\.[0-9]+)))",
  NUMBER: "(?:%{BASE10NUM})",
  BASE16NUM: "(?:0[xX]?[0-9a-fA-F]+)",
  BASE16FLOAT: "\\b(?:[+-]?(?:0x)?(?:(?:[0-9a-fA-F]+(?:\\.[0-9a-fA-F]*)?)|(?:\\.[0-9a-fA-F]+)))\\b",
  POSINT: "\\b(?:[1-9][0-9]*)\\b",
  NONNEGINT: "\\b(?:[0-9]+)\\b",
  WORD: "\\b\\w+\\b",
  NOTSPACE: "\\S+",
  SPACE: "\\s*",
  DATA: ".*?",
  GREEDYDATA: ".*",
  QUOTEDSTRING: '"(?:[^"\\\\]|\\\\.)*"',
  UUID: "[A-Fa-f0-9]{8}-(?:[A-Fa-f0-9]{4}-){3}[A-Fa-f0-9]{12}",
  // URN
  URN: "urn:[0-9A-Za-z][0-9A-Za-z-]{0,31}:(?:%[0-9a-fA-F]{2}|[0-9A-Za-z()+,.:=@;$_!*'/?#-])+",
  // Network
  CISCOMAC: "(?:[A-Fa-f0-9]{4}\\.){2}[A-Fa-f0-9]{4}",
  WINDOWSMAC: "(?:[A-Fa-f0-9]{2}-){5}[A-Fa-f0-9]{2}",
  COMMONMAC: "(?:[A-Fa-f0-9]{2}:){5}[A-Fa-f0-9]{2}",
  MAC: "(?:%{CISCOMAC}|%{WINDOWSMAC}|%{COMMONMAC})",
  IPV6: "(?:(?:[0-9A-Fa-f]{1,4}:){7}[0-9A-Fa-f]{1,4}|(?:[0-9A-Fa-f]{1,4}:){1,7}:|(?:[0-9A-Fa-f]{1,4}:){1,6}:[0-9A-Fa-f]{1,4}|(?:[0-9A-Fa-f]{1,4}:){1,5}(?::[0-9A-Fa-f]{1,4}){1,2}|(?:[0-9A-Fa-f]{1,4}:){1,4}(?::[0-9A-Fa-f]{1,4}){1,3}|(?:[0-9A-Fa-f]{1,4}:){1,3}(?::[0-9A-Fa-f]{1,4}){1,4}|(?:[0-9A-Fa-f]{1,4}:){1,2}(?::[0-9A-Fa-f]{1,4}){1,5}|[0-9A-Fa-f]{1,4}:(?::[0-9A-Fa-f]{1,4}){1,6}|:(?::[0-9A-Fa-f]{1,4}){1,7}|::(?:ffff(?::0{1,4})?:)?(?:25[0-5]|(?:2[0-4]|1?[0-9])?[0-9])(?:\\.(?:25[0-5]|(?:2[0-4]|1?[0-9])?[0-9])){3}|(?:[0-9A-Fa-f]{1,4}:){1,4}:(?:25[0-5]|(?:2[0-4]|1?[0-9])?[0-9])(?:\\.(?:25[0-5]|(?:2[0-4]|1?[0-9])?[0-9])){3})",
  IPV4: "(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)",
  IP: "(?:%{IPV6}|%{IPV4})",
  IPORHOST: "(?:%{IP}|%{HOSTNAME})",
  HOSTNAME: "\\b(?:[0-9A-Za-z][0-9A-Za-z-]{0,62})(?:\\.(?:[0-9A-Za-z][0-9A-Za-z-]{0,62}))*\\.?\\b",
  HOST: "%{HOSTNAME}",
  HOSTPORT: "%{IPORHOST}:%{POSINT}",
  // Paths
  UNIXPATH: "(?:/[\\w_%!$@:.,+\\-]*)+",
  TTY: "(?:/dev/(?:pts|tty[pq])?)(?:\\w+)?/?(?:[0-9]+)",
  WINPATH: "(?:[A-Za-z]+:|\\\\)(?:\\\\[^\\\\?*]*)+",
  PATH: "(?:%{UNIXPATH}|%{WINPATH})",
  // Dates
  MONTH: "\\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\b",
  MONTHNUM: "(?:0?[1-9]|1[0-2])",
  MONTHNUM2: "(?:0[1-9]|1[0-2])",
  MONTHDAY: "(?:(?:0[1-9])|(?:[12][0-9])|(?:3[01])|[1-9])",
  DAY: "(?:Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?)",
  YEAR: "(?:\\d\\d){1,2}",
  HOUR: "(?:2[0123]|[01]?[0-9])",
  MINUTE: "(?:[0-5][0-9])",
  SECOND: "(?:(?:[0-5]?[0-9]|60)(?:[:.,][0-9]+)?)",
  TIME: "(?:%{HOUR}:%{MINUTE}(?::%{SECOND}))",
  DATE_US: "%{MONTHNUM}[/-]%{MONTHDAY}[/-]%{YEAR}",
  DATE_EU: "%{MONTHDAY}[./-]%{MONTHNUM}[./-]%{YEAR}",
  ISO8601_TIMEZONE: "(?:Z|[+-]%{HOUR}:?%{MINUTE})",
  ISO8601_SECOND: "(?:%{SECOND}|60)",
  TIMESTAMP_ISO8601: "%{YEAR}-%{MONTHNUM2}-%{MONTHDAY}[T ]%{HOUR}:?%{MINUTE}(?::?%{SECOND})?%{ISO8601_TIMEZONE}?",
  DATE: "%{DATE_US}|%{DATE_EU}",
  DATESTAMP: "%{DATE}[- ]%{TIME}",
  TZ: "(?:[APMCE][SD]T|UTC)",
  DATESTAMP_RFC822: "%{DAY} %{MONTH} %{MONTHDAY} %{YEAR} %{TIME} %{TZ}",
  DATESTAMP_RFC2822: "%{DAY}, %{MONTHDAY} %{MONTH} %{YEAR} %{TIME} %{ISO8601_TIMEZONE}",
  DATESTAMP_OTHER: "%{DAY} %{MONTH} %{MONTHDAY} %{TIME} %{TZ} %{YEAR}",
  DATESTAMP_EVENTLOG: "%{YEAR}%{MONTHNUM2}%{MONTHDAY}%{HOUR}%{MINUTE}%{SECOND}",
  // Syslog
  SYSLOGTIMESTAMP: "%{MONTH} +%{MONTHDAY} %{TIME}",
  PROG: "[\\x21-\\x5a\\x5c\\x5e-\\x7e]+",
  SYSLOGPROG: "%{PROG:program}(?:\\[%{POSINT:pid}\\])?",
  SYSLOGHOST: "%{IPORHOST}",
  SYSLOGFACILITY: "<%{NONNEGINT:facility}(?:\\.%{NONNEGINT:priority})?>",
  HTTPDATE: "%{MONTHDAY}/%{MONTH}/%{YEAR}:%{TIME} %{INT}",
  // Log levels
  LOGLEVEL: "(?:[Aa]lert|ALERT|[Tt]race|TRACE|[Dd]ebug|DEBUG|[Nn]otice|NOTICE|[Ii]nfo|INFO|[Ww]arn(?:ing)?|WARN(?:ING)?|[Ee]rr(?:or)?|ERR(?:OR)?|[Cc]rit(?:ical)?|CRIT(?:ICAL)?|[Ff]atal|FATAL|[Ss]evere|SEVERE|EMERG(?:ENCY)?|[Ee]merg(?:ency)?)",
  // URIs
  URIPROTO: "[A-Za-z][A-Za-z0-9+\\-.]+",
  URIHOST: "%{IPORHOST}(?::%{POSINT})?",
  URIPATH: "(?:/[A-Za-z0-9$.+!*'(){},~:;=@#%&_\\-]*)+",
  URIPARAM: "\\?[A-Za-z0-9$.+!*'|(){},~@#%&/=:;_?\\-\\[\\]<>]*",
  URIPATHPARAM: "%{URIPATH}(?:%{URIPARAM})?",
  URI: "%{URIPROTO}://(?:%{USER}(?::[^@]*)?@)?(?:%{URIHOST})?(?:%{URIPATH}(?:\\?%{NOTSPACE})?)?",
  // Common log formats
  COMMONAPACHELOG: "%{IPORHOST:clientip} %{HTTPDUSER:ident} %{USER:auth} \\[%{HTTPDATE:timestamp}\\] \"(?:%{WORD:verb} %{NOTSPACE:request}(?: HTTP/%{NUMBER:httpversion})?|%{DATA:rawrequest})\" %{NUMBER:response} (?:%{NUMBER:bytes}|-)",
  COMBINEDAPACHELOG: "%{COMMONAPACHELOG} %{QS:referrer} %{QS:agent}",
  HTTPD20_ERRORLOG: "\\[%{HTTPDERROR_DATE:timestamp}\\] \\[%{LOGLEVEL:loglevel}\\] (?:\\[client %{IPORHOST:clientip}\\] )?%{GREEDYDATA:errormsg}",
  QS: "%{QUOTEDSTRING}",
  HTTPDUSER: "%{EMAILADDRESS}|%{USER}",
};

function parseCustomPatterns(raw: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const spaceIdx = trimmed.indexOf(" ");
    if (spaceIdx === -1) continue;
    const name = trimmed.slice(0, spaceIdx).trim();
    const regex = trimmed.slice(spaceIdx + 1).trim();
    if (name && regex) result[name] = regex;
  }
  return result;
}

function expandGrokPattern(
  pattern: string,
  customPatterns: Record<string, string>,
  builtins: Record<string, string>,
  depth = 0
): string {
  if (depth > 20) throw new Error("Infinite recursion detected in Grok pattern");

  const all = { ...builtins, ...customPatterns };

  return pattern.replace(/%\{([^}]+)\}/g, (_, inner) => {
    const parts = inner.split(":");
    const patternName = parts[0];
    const fieldName = parts[1];
    const dataType = parts[2];

    if (!all[patternName]) throw new Error(`Unknown Grok pattern: ${patternName}`);

    const expanded = expandGrokPattern(all[patternName], customPatterns, builtins, depth + 1);

    if (fieldName) {
      // Named capture group -- data type conversion is runtime-only, we just ignore it
      void dataType;
      return `(?<${fieldName}>${expanded})`;
    }
    return `(?:${expanded})`;
  });
}

export interface GrokResult {
  fields: Record<string, string>;
  error: string | null;
  matched: boolean;
}

export function matchGrok(
  pattern: string,
  customPatternsRaw: string,
  sampleLine: string
): GrokResult {
  if (!pattern.trim() || !sampleLine.trim()) {
    return { fields: {}, error: null, matched: false };
  }

  const customPatterns = parseCustomPatterns(customPatternsRaw);

  let expanded: string;
  try {
    expanded = expandGrokPattern(pattern, customPatterns, BUILTIN_PATTERNS);
  } catch (e) {
    return {
      fields: {},
      error: e instanceof Error ? e.message : "Pattern expansion failed",
      matched: false,
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(expanded, "d");
  } catch (e) {
    return {
      fields: {},
      error: e instanceof Error ? `Invalid regex after expansion: ${e.message}` : "Invalid regex",
      matched: false,
    };
  }

  const match = regex.exec(sampleLine);
  if (!match) {
    return { fields: {}, error: null, matched: false };
  }

  const groups = match.groups ?? {};
  const fields: Record<string, string> = {};
  for (const [key, val] of Object.entries(groups)) {
    if (val !== undefined) fields[key] = val;
  }

  return { fields, error: null, matched: true };
}

export function getPatternSuggestions(query: string): string[] {
  const q = query.toUpperCase();
  return Object.keys(BUILTIN_PATTERNS)
    .filter((name) => name.includes(q))
    .slice(0, 20);
}
