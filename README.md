# snaphub

A toolkit for Elasticsearch engineers. Modular, browser-based tools for common ES workflows — no backend required.

## Tools

| Tool | Category | Description |
|---|---|---|
| Date Math Calculator | Utilities | Evaluate ES date math expressions with step-by-step breakdown |
| Base64 Encoder / Decoder | Utilities | Encode/decode base64 with URL-safe variant support |
| JSON / NDJSON Converter | Utilities | Convert between JSON arrays and NDJSON in either direction |
| Hits to Bulk Index | Indexing | Convert search response hits into `_bulk` API commands |
| Reindex Builder | Indexing | Compose a `POST _reindex` request with all options |
| Search Template Builder | Search | Build and render Mustache search templates with live param substitution |
| ILM Policy Visualizer | Cluster | Paste an ILM policy and see phases, transitions, and actions at a glance |
| ILM Policy Builder | Cluster | Drag-and-drop phase builder that generates a `PUT _ilm/policy` request |

## Features

- All state is persisted to `localStorage` automatically — work is restored on return
- Unsaved-changes guard: warns before navigating away or closing the browser
- Dark theme throughout, no light mode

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

1. Register it in `lib/tools-registry.ts` — sidebar and home grid update automatically
2. Add the icon to `lib/tool-icons.tsx` if using a new MUI icon name
3. Add business logic in `tools/<id>/logic.ts` — pure TS, no React
4. Build the UI in `tools/<id>/<Name>Tool.tsx` (`"use client"`)
   - Use `usePersistedState` for all user-editable state
   - Call `useDirtyGuard(isDirty)` with a meaningful dirty condition
5. Create the page at `app/tools/<id>/page.tsx`

## Project Structure

```
app/
  page.tsx                    # Home — tool card grid
  icon.svg                    # Favicon
  tools/<id>/page.tsx         # Individual tool pages
components/
  ElasticTextBox/             # Monaco-based editor with toolbar
  layout/                     # AppShell, TopBar, Sidebar, Footer
  ToolCard/                   # Card shown on home page
hooks/
  usePersistedState.ts        # localStorage persistence (drop-in for useState)
  useDirtyGuard.ts            # beforeunload + sidebar nav guard registration
lib/
  dirty-context.tsx           # Global dirty state context
  tool-icons.tsx              # Icon map keyed by registry icon name
  tools-registry.ts           # Central tool manifest
  theme.ts                    # MUI dark theme
tools/
  <id>/logic.ts               # Pure TS business logic
  <id>/<Name>Tool.tsx         # React tool component
```
