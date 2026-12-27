# React Custom Table Component

A responsive, CMS-driven table component for React: editors build tables in Contentful, and the component renders them with typed cells and a mobile comparison view.

**Live demo: [table-showcase.netlify.app](https://table-showcase.netlify.app/)**

[![CI](https://github.com/AaronMullan/tables/actions/workflows/ci.yml/badge.svg)](https://github.com/AaronMullan/tables/actions/workflows/ci.yml)

## Background

I built this for an employer's marketing site, where content editors needed to build comparison and feature tables in the CMS without a developer. It was finished but never shipped: the team was laid off first. This repo is the component on its own, pointed at a demo Contentful space (hence the band and sports data).

The **comparison mode** handles the hardest layout case. A table that compares several products side by side doesn't fit on a phone, and squeezing every column in makes it unreadable. Instead, below the tablet breakpoint a comparison table keeps the row labels and the first product, and lets the reader choose the second one from a "Compare" dropdown.

<img width="927" height="428" alt="Screenshot 2026-12-02 at 4 43 47 PM" src="https://github.com/user-attachments/assets/13220a86-2353-4779-8fb6-56d12be3828e" />

## Features

- Table title and an optional rich-text footnote (centered or left-aligned)
- Zebra striping on either alternating rows or alternating columns
- Two responsive modes:
  - **Regular** tables can keep the first column sticky while the rest scroll horizontally
  - **Comparison** tables switch, at tablet and mobile widths, to a three-column view whose third column is picked from a "Compare" dropdown
- Cell types: plain text, rich text, check mark or X mark, progress bar, "out of five stars" rating, and custom image
- Header cell types: plain text, rich text, image, and blank

## How it's built

- **Content model first.** All table data comes from Contentful, so new tables are created in the CMS without code changes. A small Vite plugin (`vite.config.ts`) fetches the `table` entries from the Content Delivery API when the site builds and serves them as a module, so the access token never reaches the browser. `toTables` (`src/contentful/toTables.ts`) follows the API's links from each table to its headers, rows, cells and images.
- **Cell rendering by type.** `TableCell` and `TableHeader` switch on each cell's `cellValueType` and render the matching markup; rich text goes through Contentful's `documentToReactComponents`.
- **Breakpoint-aware filtering.** `Table` reads the current breakpoint with `useBreakpointIndex` from `@theme-ui/match-media`. Below the tablet breakpoint, a comparison table with more than three columns keeps columns 1 and 2 and swaps in the column chosen in `TableFilter`.
- **Style logic as functions.** `getTableStyles` and `getFootnoteStyles` (`src/components/table/styles.ts`) return Theme UI `sx` objects from the boolean props: striping direction, sticky first column, and a first-column width that narrows as the number of columns grows.
- **Data-driven ratings.** `ProgressBar` turns a numerator and denominator into either a percentage bar or an out-of-five star rating drawn to the nearest half star, in gray or teal. The maths lives in `progress.ts`: a zero or missing denominator gives an empty bar, never `NaN` or `Infinity`.
- **Pure logic, tested.** Column filtering (`comparison.ts`), rating maths (`progress.ts`), the style functions and the Contentful mapping (`toTables.ts`) are plain functions with unit tests. The selected comparison column is stored as an index and derived on every render, so duplicate or missing dropdown labels can't select a column that doesn't exist.

### Trade-offs

- **Moved from Gatsby to Vite.** The component was built on Gatsby, the employer's stack. Gatsby is now in maintenance mode and its dependency tree kept raising security advisories that couldn't be patched, so the demo moved to Vite. Only the data loading and the rich text renderer had to change. Theme UI, also from the employer's stack, stays.
- **Data is fetched at build time, not in the browser.** The page shows what was published when the site was last built, and a content change needs a rebuild. In return there is no loading state and no token in the bundle. The page is client-rendered: without Gatsby's static HTML, the tables need JavaScript to appear.
- **Styles target the table from its container** (`getTableStyles` returns one `sx` object) rather than styling each cell, because striping direction, stickiness and the first-column width are table-level options. Selectors use `:nth-of-type` and `data-column` rather than `:nth-child`, because Emotion places `<style>` tags between elements in server-rendered HTML. The demo no longer server-renders, but the component stays safe for a host that does.
- **Types are hand-written** (`types.ts`) rather than generated from the Contentful space, so `npm run typecheck` works in CI without a Contentful token.

## Accessibility

A table component is mostly judged on its semantics, so:

- Each `<table>` takes its accessible name from the visible title (`aria-labelledby`). The title is a heading rather than a `<caption>`, because the Compare dropdown sits between the title and the table.
- Column headers are `<th scope="col">` and each row's first cell is a `<th scope="row">`, so screen readers announce both labels for every cell. The empty corner cell is a `<td>`.
- Check and X icons are labelled "Yes" and "No". Header images use the column's dropdown text as alt text, and cell images use the cell's plain text (Contentful has no separate alt field; with none they're treated as decorative).
- Bars are `role="progressbar"` with `aria-valuenow`/`valuemax`/`valuetext`. A star rating is one `role="img"` labelled, for example, "3.3 out of 5 stars", with the individual star SVGs hidden.
- When a table is wider than the screen, its scroll container becomes a focusable, named `region` so keyboard users can scroll it, and a fade at the right edge plus a "Scroll sideways" hint show that there's more.
- Changing the compared column is announced through a polite live region ("Now comparing Velvet Underground with Grateful Dead").

These are covered by the Testing Library tests in `src/components/table/__tests__/`.

## Usage

`Table` takes Contentful-shaped data. Every header and cell object carries a `cellValueType` that selects how it renders.

```tsx
import Table from '../components/table';

<Table
  title="Plan comparison"
  isComparison                       // enables the mobile "Compare" dropdown
  isRegularTableFirstColumnSticky={false} // only applies when isComparison is false
  isAlternatingColumnsAreGray={false}     // stripe rows instead of columns
  isFootnoteLeftAligned
  footnote={footnoteRichText}        // Contentful rich text document, optional
  columnHeaders={[
    { id: 'h0', cellValueType: 'Blank' },
    { id: 'h1', cellValueType: 'Plain Text', plainText: 'Basic', comparisonValueDropdownText: 'Basic' },
    { id: 'h2', cellValueType: 'Asset', asset: { url: '/pro.png' }, comparisonValueDropdownText: 'Pro' },
  ]}
  rows={[
    {
      id: 'r0',
      tableCells: [
        { id: 'c0', cellValueType: 'Plain Text', plainText: 'Offline mode' },
        { id: 'c1', cellValueType: 'Gray X' },
        { id: 'c2', cellValueType: 'Blue Check' },
      ],
    },
    {
      id: 'r1',
      tableCells: [
        { id: 'c3', cellValueType: 'Plain Text', plainText: 'Rating' },
        { id: 'c4', cellValueType: 'Progress Bar', progressBarNumerator: 3, progressBarDenominator: 5, progressBarAsStars: true },
        { id: 'c5', cellValueType: 'Progress Bar', progressBarNumerator: 8, progressBarDenominator: 10, progressBarColor: 'Teal' },
      ],
    },
  ]}
/>
```

Cell `cellValueType` values: `Plain Text`, `Rich Text`, `Blue Check`, `Gray X`, `Progress Bar`, `Customizable Asset` (uses `url`), `Blank`.

## Tech stack

- Vite 8, React 18, TypeScript
- Theme UI (`sx` styling, `@theme-ui/match-media`), Emotion
- Vitest, Testing Library, GitHub Actions
- Contentful (Content Delivery API, `@contentful/rich-text-react-renderer`)
- Hosted on Netlify

## Running locally

Requires Node.js 22 (see `.nvmrc`). The build is only verified on Node 22.

```bash
git clone https://github.com/AaronMullan/tables.git
cd tables
nvm use
npm ci
cp .env.example .env   # then fill in CONTENTFUL_ACCESS_TOKEN
npm run dev            # http://localhost:5173
```

`CONTENTFUL_ACCESS_TOKEN` is a Contentful Content Delivery API token for the space set in `vite.config.ts`. It is read from `.env` locally and from the host's environment variables in production, and only at build time. Other scripts: `npm run build`, `npm run preview`, `npm run typecheck`, `npm test` (Vitest and Testing Library; no Contentful token needed). CI runs the typecheck and tests on every push and pull request.
