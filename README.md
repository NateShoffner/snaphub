# snaphub

A toolkit for Elasticsearch engineers. Modular, browser-based tools for common ES workflows — no backend required.

## Tools

| Tool | Path | Description |
|---|---|---|
| Hits → Bulk Index | `/tools/hits-to-bulk` | Convert search response hits into `_bulk` API commands |

## Stack

- [Next.js 16](https://nextjs.org) — App Router, TypeScript
- [MUI v9](https://mui.com) — dark-themed component library
- [Tailwind CSS v4](https://tailwindcss.com)
- [Monaco Editor](https://github.com/microsoft/monaco-editor) — syntax-highlighted editing and output

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Adding a Tool

1. Register it in `lib/tools-registry.ts`
2. Add business logic in `tools/<id>/logic.ts`
3. Build the UI in `tools/<id>/<Name>Tool.tsx` (`"use client"`)
4. Create the page at `app/tools/<id>/page.tsx`

The sidebar and home page card grid update automatically from the registry.

## Project Structure

```
app/
  page.tsx                    # Home — tool card grid
  tools/<id>/page.tsx         # Individual tool pages
components/
  ElasticTextBox/             # Reusable Monaco-based editor with toolbar
  layout/                     # AppShell, TopBar, Sidebar
  ToolCard/                   # Card shown on home page
lib/
  tools-registry.ts           # Central tool manifest
  theme.ts                    # MUI dark theme
tools/
  <id>/logic.ts               # Pure TS business logic
  <id>/<Name>Tool.tsx         # React tool component
```
