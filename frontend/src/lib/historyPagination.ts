/**
 * Paging for the DCA execution history.
 *
 * The history endpoint returns one slice of records and no total, and
 * `executions_completed` can differ from the number of stored records. So the
 * page count comes from the records themselves: the page asks for one record
 * more than it shows, and that extra record tells whether an older page exists.
 */
export interface HistoryPage<T> {
  /** Records to show on this page (at most `pageSize`). */
  rows: T[];
  /** A newer page exists (we are not on page 1). */
  hasNewer: boolean;
  /** An older page exists (the probe record came back). */
  hasOlder: boolean;
  /** Total pages, once known (on the last page); null while older pages exist. */
  pageCount: number | null;
  /** Total history records, once known (on the last page); else null. */
  knownTotal: number | null;
}

/** How many records to request for one page: one extra to detect an older page. */
export function historyFetchLimit(pageSize: number): number {
  return pageSize + 1;
}

/** 1-based index of the first record on `page`. */
export function historyStart(page: number, pageSize: number): number {
  return (page - 1) * pageSize + 1;
}

export function paginateHistory<T>(fetched: T[], page: number, pageSize: number): HistoryPage<T> {
  const rows = fetched.slice(0, pageSize);
  const hasOlder = fetched.length > pageSize;
  const hasNewer = page > 1;
  if (hasOlder) {
    return { rows, hasNewer, hasOlder, pageCount: null, knownTotal: null };
  }
  // Last page. An empty page after page 1 means the history ended exactly on
  // the previous page.
  const pageCount = rows.length === 0 && page > 1 ? page - 1 : page;
  const knownTotal = (page - 1) * pageSize + rows.length;
  return { rows, hasNewer, hasOlder, pageCount, knownTotal };
}

export function historyPageLabel(page: number, pageCount: number | null): string {
  return pageCount === null ? `Page ${page}` : `Page ${page} of ${pageCount}`;
}
