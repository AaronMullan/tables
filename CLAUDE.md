# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Use Node 22 (`nvm use`, from `.nvmrc`).

- `npm run dev`: Vite dev server on http://localhost:5173. Needs `CONTENTFUL_ACCESS_TOKEN` in `.env` (copy `.env.example`).
- `npm run build` / `npm run preview`: production build into `dist/` and a local preview of it. The build also needs the Contentful token.
- `npm run typecheck`: `tsc --noEmit`.
- `npm test`: Vitest (jsdom) with Testing Library. Single file: `npx vitest run src/components/table/__tests__/comparison.test.ts`. Single test: add `-t "test name"`.

CI (`.github/workflows/ci.yml`) runs only `typecheck` and `test`. Neither needs a Contentful token, so keep it that way. A build is not run in CI, so run `npm run build` locally after dependency or config changes. Netlify builds with the settings in `netlify.toml`. There is no lint script. Prettier config: 2 spaces, single quotes.

## Architecture

This is a Vite + React + Theme UI demo of one CMS-driven `Table` component. `src/App.tsx` renders one `Table` for each Contentful `table` entry. `src/main.tsx` mounts it inside a `ThemeUIProvider` with `useRootStyles: false`: the layout was built without Theme UI's global styles (`box-sizing: border-box`, `body { margin: 0 }`), so don't turn them on.

**How data gets to the table:** the `contentful-tables` plugin in `vite.config.ts` (the space ID is there too) calls `fetchTables` (`src/contentful/fetchTables.ts`) once per build or dev-server start. That requests the `table` entries from the Content Delivery API, and `toTables` (`src/contentful/toTables.ts`) follows the links to headers, rows, cells and assets and returns `TableData[]`. The plugin serves the result as the module `virtual:contentful-tables` (typed in `src/vite-env.d.ts`), which `App.tsx` imports. The token is used only in Node and must not reach the bundle: don't rename it with a `VITE_` prefix or read it from `import.meta.env`. Restart the dev server to pick up content changes.

To add a Contentful field you must change **both** `toTables.ts` and the hand-written types in `src/components/table/types.ts`. The page order of the tables is the API order (`-sys.updatedAt`).

The CMS data is loosely typed. `cellValueType` is a `string`, not a union, and every field (including array entries) can be `null`. Components must handle unknown types and null values.

**Rendering:** `TableHeader` and `TableCell` switch on `cellValueType`. The names for the two are different: headers use `'Asset'`, while cells use `'Customizable Asset'` (with `url`), and only cells have `'Progress Bar'`, `'Blue Check'` and `'Gray X'`. Rich text fields are Contentful documents, rendered by `RichText.tsx` with `@contentful/rich-text-react-renderer`.

**Logic is kept separate from components** in `src/components/table/`, and each piece has unit tests:
- `comparison.ts`: below `TABLET_BREAKPOINT_INDEX` (from `useBreakpointIndex`), a comparison table with more than 3 columns shows column 0, column 1 and the column picked in `TableFilter`. `Table` stores the *requested* index and recomputes a valid one with `resolveComparisonIndex` on every render. Don't store the derived column.
- `progress.ts`: turns numerator and denominator into a bar width or a star rating. A zero or missing denominator must give an empty bar, never `NaN`.
- `styles.ts`: `getTableStyles` returns a single `sx` object applied to the scroll container, which styles the whole table from outside: striping, the sticky first column, and first-column width. Selectors use `:nth-of-type` and `data-column`, **not** `:nth-child`, because Emotion puts `<style>` tags between elements in server-rendered HTML. The demo is client-rendered now, but keep the component safe for server rendering.

**JSX pragma:** components that use `sx` on plain elements start with `/** @jsxImportSource theme-ui */` (tsconfig uses `"jsx": "react-jsx"`). Keep the pragma in any file that passes `sx` to a plain DOM element. Don't go back to the classic `/** @jsx jsx */` pragma: its types reject Theme UI components with current `@types/react`.

**Dependencies:** `jsdom` stays on 30.x. With jsdom 31, Testing Library's role queries can't find `<option>` elements and `Table.test.tsx` fails.

## Accessibility is part of the contract

`__tests__/Table.test.tsx` checks the table semantics. Don't regress them:
- The `<table>` and its scroll `region` are named by the `<h3>` title through `aria-labelledby` (not a `<caption>`). The region is focusable only when it overflows.
- Column headers are `<th scope="col">`. Each row's first cell is `<th scope="row">`. The empty corner cell is a `<td>`.
- Check and X icons have the labels "Yes" and "No". Header image alt text comes from `comparisonValueDropdownText`, and cell image alt text from `plainText`. With neither, the image is decorative.
- Progress bars use `role="progressbar"` with aria-value attributes. A star rating is one `role="img"` labelled like "3.3 out of 5 stars".
- Changing the compared column is announced through the `role="status"` live region.

Tests set the breakpoint by mocking `@theme-ui/match-media`'s `useBreakpointIndex` through a `vi.hoisted` object (see `Table.test.tsx`).
