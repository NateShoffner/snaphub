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
2. `lib/tool-icons.tsx` - add the icon to the `ICON_MAP` if it's a new MUI icon name
3. `tools/<id>/logic.ts` - pure TypeScript, no React, no side effects
4. `tools/<id>/<Name>Tool.tsx` - `"use client"`, imports logic + `ElasticTextBox`
5. `app/tools/<id>/page.tsx` - server component, imports the tool component, exports metadata

## Key components

**`ElasticTextBox`** (`components/ElasticTextBox/index.tsx`)
- Monaco-based editor/viewer with toolbar (Format, Word Wrap, Copy, Clear)
- Props: `value`, `onChange`, `readOnly`, `language` (`"json"` | `"plaintext"` | `"devtools"`), `label`, `height`
- Use for all ES query/response input and output panels

**Tools registry** (`lib/tools-registry.ts`)
- Single source of truth for every tool: id, name, description, category, href, tags, badge, icon
- Categories: `"indexing"` | `"search"` | `"mapping"` | `"cluster"` | `"utilities"`
- `CATEGORY_DESCRIPTIONS` holds the subtitle shown under each group heading

**Icon map** (`lib/tool-icons.tsx`)
- Maps registry `icon` string names to MUI icon components
- Used by `ToolCard` and `Sidebar` to render per-tool icons
- Add new icons here when adding a tool with a new icon name

## Hooks

**`usePersistedState`** (`hooks/usePersistedState.ts`)
- Drop-in replacement for `useState` that reads/writes `localStorage`
- SSR-safe: initializes with `initialValue`, loads from storage after mount
- Writes are debounced 400ms. Key format: `snaphub:<tool>:<field>`
- Use for all user-editable tool state (inputs, settings, toggles)
- Do NOT use for derived/transient state (errors, computed output, drag state)

**`useDirtyGuard`** (`hooks/useDirtyGuard.ts`)
- Call with a boolean `isDirty` computed from tool state
- Registers dirty status into global `DirtyContext` (read by Sidebar for nav guard)
- Adds `beforeunload` listener when dirty to warn on browser close/refresh
- Cleans up automatically on unmount

## State persistence pattern

Every tool should:
1. Use `usePersistedState("tool-id:field", initialValue)` for all user-editable state
2. Call `useDirtyGuard(isDirty)` where `isDirty` reflects meaningful user content
3. Leave derived state (`error`, `result`, `output`, computed values) as plain `useState`

```tsx
// Example
const [input, setInput] = usePersistedState<string>("my-tool:input", "");
useDirtyGuard(input !== "");
```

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
- Commit messages use conventional commit format: `type(scope): description`
- Never add `Co-Authored-By` trailers to commits
