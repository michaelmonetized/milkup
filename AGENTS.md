# AGENTS.md — milkup

Next.js 16 (Turbopack) + React 19 + TipTap v3 WYSIWYG markdown editor with lazy-loaded Convex media picker.

## Fast Verification Commands

- **Fast full check (<1s):** `bun run check` (`typecheck` + `lint` + `test`)
- **Typecheck (native Go `tsgo`):** `bun run typecheck`
- **Lint (native Rust `oxlint`):** `bun run lint`
- **Unit & smoke tests (Bun):** `bun test`
- **Production build (tsgo + Turbopack FS cache):** `bun run build`
- **Dev server:** `bun run dev`

Run `bun run check` during edits; reserve `bun run build` for final verification before pushing.

## Source Map (Read Source Directly)

- `app/layout.tsx`, `app/page.tsx`, `app/globals.css` — static App Router shell (`○ /`)
- `components/EditorPage.tsx` — page state, localStorage drafts, lazy `next/dynamic` `MediaPicker`
- `components/RichEditor.tsx` — memoized TipTap editor (`StarterKit` + `Image`), 150ms debounced markdown sync + blur/save flush
- `components/Toolbar.tsx` — memoized formatting bar using TipTap `useEditorState` integer bitmask
- `components/MediaPicker.tsx` — lazy Convex client/provider + indexed `listMediaByType` modal
- `lib/converters.ts` — linear $O(N)$ `htmlToMarkdown` + lazy `MarkdownIt` `markdownToHtml`
- `lib/converters.test.ts` — fast unit & smoke tests (converters, Convex refs, TipTap extension dedup)
- `convex/schema.ts`, `convex/media.ts`, `convex/_generated/*` — Convex media table & stubbed generated refs

## Known Repo Facts (Avoid Wasted Exploration)

- **Editor is TipTap, not Milkdown.** Do not re-add Milkdown.
- **`ARCHITECTURE.md` and `BUILDPLAN.md` (31 KB) are historical Mar-2026 planning docs** and are partially stale; inspect the 7 source files above instead.
- **Convex `_generated/*` files are static stubs** until `bunx convex init` / `bunx convex deploy` is run. `convex/tsconfig.json` is excluded from root `tsconfig.json`.
- **No `.github/workflows` or Vercel project** is linked in this repo.
- **TypeScript incremental cache** lives in `.next/cache/tsconfig.tsbuildinfo` (gitignored); never commit `*.tsbuildinfo`.
- **Before committing:** run `gitleaks protect --staged`. Convex schema/migration changes require explicit owner approval.
