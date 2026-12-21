import { describe, expect, it } from 'vitest';
import { historyFetchLimit, historyPageLabel, historyStart, paginateHistory } from './historyPagination';

const records = (n: number, from = 1) => Array.from({ length: n }, (_, i) => from + i);

describe('paginateHistory', () => {
  it('requests one probe record more than the page shows', () => {
    expect(historyFetchLimit(10)).toBe(11);
    expect(historyStart(1, 10)).toBe(1);
    expect(historyStart(3, 10)).toBe(21);
  });

  it('partial first page: one page, total known', () => {
    const p = paginateHistory(records(4), 1, 10);
    expect(p.rows).toEqual(records(4));
    expect(p).toMatchObject({ hasNewer: false, hasOlder: false, pageCount: 1, knownTotal: 4 });
  });

  it('exactly full page without a probe record: last page', () => {
    const p = paginateHistory(records(10), 1, 10);
    expect(p.rows).toHaveLength(10);
    expect(p).toMatchObject({ hasOlder: false, pageCount: 1, knownTotal: 10 });
  });

  it('full page with a probe record: older page exists, count not known yet', () => {
    const p = paginateHistory(records(11), 1, 10);
    expect(p.rows).toEqual(records(10));
    expect(p).toMatchObject({ hasNewer: false, hasOlder: true, pageCount: null, knownTotal: null });
  });

  it('partial last page after full pages', () => {
    const p = paginateHistory(records(3, 21), 3, 10);
    expect(p).toMatchObject({ hasNewer: true, hasOlder: false, pageCount: 3, knownTotal: 23 });
  });

  it('empty page after page 1: history ended on the previous page', () => {
    const p = paginateHistory([], 2, 10);
    expect(p).toMatchObject({ rows: [], hasNewer: true, hasOlder: false, pageCount: 1, knownTotal: 10 });
  });

  it('empty first page: no history', () => {
    expect(paginateHistory([], 1, 10)).toMatchObject({ pageCount: 1, knownTotal: 0, hasOlder: false });
  });

  it('labels a known and an unknown page count', () => {
    expect(historyPageLabel(2, 3)).toBe('Page 2 of 3');
    expect(historyPageLabel(2, null)).toBe('Page 2');
  });
});
