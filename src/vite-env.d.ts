/// <reference types="vite/client" />

declare module 'virtual:contentful-tables' {
  import type { TableData } from './components/table/types';

  /** Every Contentful `table` entry, fetched at build time (see vite.config.ts). */
  const tables: TableData[];
  export default tables;
}
