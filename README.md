# snaphub

A toolkit for Elasticsearch engineers. Modular, browser-based tools for common ES workflows — no backend required.

## Tools

| Tool | Category | Path |
|---|---|---|
| Date Math Calculator | Utilities | `/tools/date-math` |
| Base64 Encoder / Decoder | Utilities | `/tools/base64` |
| JSON / NDJSON Converter | Utilities | `/tools/json-ndjson` |
| Hits to Bulk Index | Indexing | `/tools/hits-to-bulk` |
| Search Template Builder | Search | `/tools/search-template` |

## Stack

- [Next.js 16](https://nextjs.org) — App Router, TypeScript
- [MUI v9](https://mui.com) — dark-themed component library
- [Monaco Editor](https://github.com/microsoft/monaco-editor) — syntax-highlighted editing and output
- [Mustache.js](https://github.com/janl/mustache.js) — search template rendering

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npx tsc --noEmit
```

## Adding a Tool

1. Register it in `lib/tools-registry.ts` (sidebar and home grid update automatically)
2. Add business logic in `tools/<id>/logic.ts` — pure TS, no React
3. Build the UI in `tools/<id>/<Name>Tool.tsx` (`"use client"`)
4. Create the page at `app/tools/<id>/page.tsx`

## Project Structure

```
app/
  page.tsx                    # Home — tool card grid
  tools/<id>/page.tsx         # Individual tool pages
components/
  ElasticTextBox/             # Monaco-based editor with toolbar
  layout/                     # AppShell, TopBar, Sidebar, Footer
  ToolCard/                   # Card shown on home page
lib/
  tools-registry.ts           # Central tool manifest
  tool-icons.tsx              # Icon map keyed by registry icon name
  theme.ts                    # MUI dark theme
tools/
  <id>/logic.ts               # Pure TS business logic
  <id>/<Name>Tool.tsx         # React tool component
```
