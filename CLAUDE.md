# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Use Node 22 (`nvm use`, from `.nvmrc`). The build is only verified on Node 22. `.npmrc` sets `legacy-peer-deps`, so run `npm ci` without extra flags.

`webpack` is a direct dependency pinned to `~5.111.1`, and an `overrides` entry forces every package to use that version. Gatsby (4 and 5) imports `webpack/lib/Template`, which webpack 5.112 and later no longer ship. Don't raise the pin or remove the direct dependency. Without the direct dependency, npm installs webpack inside `gatsby/` and other packages can't find it. Either change breaks `npm run build`, while typecheck and tests still pass, so run a build after any dependency change.

`overrides` also pins `@lezer/lr` to `1.4.10`. Gatsby compiles `gatsby-config.ts` with Parcel, whose JSON parser (`@mischnic/json-sourcemap`) fails on `@lezer/lr` 1.4.14 with `Undefined dialect json specified`. The other `overrides` entries (`lodash`, `sharp`, `uuid` and so on) force patched versions of packages that Gatsby pins to vulnerable ones. A few advisories remain that no override can fix (`css-what`, `glob`, `webpack-dev-middleware`, `@graphql-tools/utils`, `@parcel/reporter-dev-server`, `file-type`, `decode-uri-component`): their fixes are in major versions Gatsby 5 cannot load.

- `npm run develop`: dev server on http://localhost:8000. Needs `CONTENTFUL_ACCESS_TOKEN` in `.env` (copy `.env.example`).
- `npm run build` / `npm run serve`: production build and preview. Also need the Contentful token.
- `npm run typecheck`: `tsc --noEmit`.
- `npm test`: Vitest (jsdom) with Testing Library. Single file: `npx vitest run src/components/table/__tests__/comparison.test.ts`. Single test: add `-t "test name"`.

CI (`.github/workflows/ci.yml`) runs only `typecheck` and `test`. Neither needs a Contentful token, so keep it that way. There is no lint script. Prettier config: 2 spaces, single quotes.

## Architecture

This is a Gatsby 5 + Theme UI demo of one CMS-driven `Table` component. The page `src/pages/index.tsx` renders one `Table` for each Contentful `Table` entry.

**How data gets to the table:** Contentful → `gatsby-source-contentful` (the space ID is in `gatsby-config.ts`) → one `useStaticQuery` in `src/hooks/getData.ts` → `TableData[]` → `<Table {...table} />`. To add a Contentful field you must change **both** the GraphQL query in `getData.ts` and the hand-written types in `src/components/table/types.ts`. The types are hand-written on purpose. Don't switch to Gatsby's generated `src/gatsby-types.d.ts`: it is gitignored and only exists after a build with a token, so CI would break.

The CMS data is loosely typed. `cellValueType` is a `string`, not a union, and every field (including array entries) can be `null`. Components must handle unknown types and null values.

**Rendering:** `TableHeader` and `TableCell` switch on `cellValueType`. The names for the two are different: headers use `'Asset'`, while cells use `'Customizable Asset'` (with `url`), and only cells have `'Progress Bar'`, `'Blue Check'` and `'Gray X'`. Only `RichText.tsx` and `getData.ts` import from Gatsby. Everything else is plain React and Theme UI.

**Logic is kept separate from components** in `src/components/table/`, and each piece has unit tests:
- `comparison.ts`: below `TABLET_BREAKPOINT_INDEX` (from `useBreakpointIndex`), a comparison table with more than 3 columns shows column 0, column 1 and the column picked in `TableFilter`. `Table` stores the *requested* index and recomputes a valid one with `resolveComparisonIndex` on every render. Don't store the derived column.
- `progress.ts`: turns numerator and denominator into a bar width or a star rating. A zero or missing denominator must give an empty bar, never `NaN`.
- `styles.ts`: `getTableStyles` returns a single `sx` object applied to the scroll container, which styles the whole table from outside: striping, the sticky first column, and first-column width. Selectors use `:nth-of-type` and `data-column`, **not** `:nth-child`, because Emotion puts `<style>` tags between elements in server-rendered HTML.

**JSX pragma:** components that use `sx` on plain elements start with `/** @jsx jsx */` and `import { jsx } from 'theme-ui'` (tsconfig uses `"jsx": "react"`). Keep the pragma in any file that passes `sx` to a plain DOM element.

## Accessibility is part of the contract

`__tests__/Table.test.tsx` checks the table semantics. Don't regress them:
- The `<table>` and its scroll `region` are named by the `<h3>` title through `aria-labelledby` (not a `<caption>`). The region is focusable only when it overflows.
- Column headers are `<th scope="col">`. Each row's first cell is `<th scope="row">`. The empty corner cell is a `<td>`.
- Check and X icons have the labels "Yes" and "No". Header image alt text comes from `comparisonValueDropdownText`, and cell image alt text from `plainText`. With neither, the image is decorative.
- Progress bars use `role="progressbar"` with aria-value attributes. A star rating is one `role="img"` labelled like "3.3 out of 5 stars".
- Changing the compared column is announced through the `role="status"` live region.

Tests set the breakpoint by mocking `@theme-ui/match-media`'s `useBreakpointIndex` through a `vi.hoisted` object (see `Table.test.tsx`).
