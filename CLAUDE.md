# snaphub: Claude Code Guide

## What this project is

A modular, client-side toolkit for Elasticsearch engineers. No backend. All tools run in the browser.

## Commands

```bash
npm run dev       # Start dev server (localhost:3000)
npm run build     # Production build
npx tsc --noEmit  # Type check
```

## Adding a tool

1. `lib/tools-registry.ts` - add a `ToolDefinition` entry (sidebar + home grid auto-update)
2. `tools/<id>/logic.ts` - pure TypeScript, no React, no side effects
3. `tools/<id>/<Name>Tool.tsx` - `"use client"`, imports logic + `ElasticTextBox`
4. `app/tools/<id>/page.tsx` - server component, imports the tool component, exports metadata

## Key components

**`ElasticTextBox`** (`components/ElasticTextBox/index.tsx`)
- Monaco-based editor/viewer with toolbar (Format, Word Wrap, Copy, Clear)
- Props: `value`, `onChange`, `readOnly`, `language` (`"json"` | `"plaintext"` | `"devtools"`), `label`, `height`
- Use for all ES query/response input and output panels

**Tools registry** (`lib/tools-registry.ts`)
- Single source of truth for every tool: id, name, description, category, href, tags, badge
- Categories: `"indexing"` | `"search"` | `"mapping"` | `"cluster"` | `"utilities"`
- `CATEGORY_DESCRIPTIONS` holds the subtitle shown under each group heading

## MUI v9 gotchas

- Style props (`fontWeight`, `alignItems`, `flexWrap`, etc.) go in `sx`, not directly on components
- `primaryTypographyProps` is removed from `ListItemText`. Use `slotProps={{ primary: { sx: ... } }}`
- Never pass `component={Link}` from a Server Component. Wrap with `<Link>` or mark the component `"use client"`

## Conventions

- No em dashes anywhere in UI text or code comments
- Business logic lives in `logic.ts`, not inside React components
- Tools are self-contained - each tool directory owns its logic and UI
- `ElasticTextBox` is the standard for any text input/output in a tool
- Dark theme always, no light mode toggle
