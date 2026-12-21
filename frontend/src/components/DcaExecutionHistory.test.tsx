import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DcaExecutionHistory } from './DcaExecutionHistory';
import type { DCAExecution } from '@/types';

const exec = (index: number): DCAExecution => ({
  index,
  dca_id: 1,
  ledger: 1000 + index,
  amount_in: '10',
  amount_out: '9',
  remaining_budget: '100',
  next_execution_ledger: 2000 + index,
  swapped: true,
});
const execs = (n: number, from = 1) => Array.from({ length: n }, (_, i) => exec(from + i));

function renderHistory(props: Partial<Parameters<typeof DcaExecutionHistory>[0]> = {}) {
  const onPageChange = vi.fn();
  render(
    <DcaExecutionHistory
      executions={[]}
      completed={0}
      page={1}
      pageSize={10}
      error={null}
      onPageChange={onPageChange}
      {...props}
    />,
  );
  return { onPageChange };
}

const bodyRows = () => screen.queryAllByRole('row').length - 1; // minus header row

describe('DcaExecutionHistory', () => {
  afterEach(() => cleanup());

  it('pages from the history, not from executions_completed', () => {
    // 25 executions completed, but only 4 records stored: one page, no pager.
    renderHistory({ executions: execs(4), completed: 25 });
    expect(bodyRows()).toBe(4);
    expect(screen.queryByTestId('history-page-label')).toBeNull();
    expect(screen.queryByText(/Older/)).toBeNull();
  });

  it('keeps the completed total visible when it differs from the history', () => {
    renderHistory({ executions: execs(4), completed: 25 });
    expect(screen.getByTestId('history-completed-note').textContent).toBe(
      '25 executions completed; 4 recorded in history.',
    );
  });

  it('hides the note when the totals match', () => {
    renderHistory({ executions: execs(4), completed: 4 });
    expect(screen.queryByTestId('history-completed-note')).toBeNull();
  });

  it('full page with a probe record shows 10 rows and enables Older', () => {
    const { onPageChange } = renderHistory({ executions: execs(11), completed: 3 });
    expect(bodyRows()).toBe(10);
    expect(screen.getByTestId('history-page-label').textContent).toBe('Page 1');
    const older = screen.getByRole('button', { name: /Older/ });
    expect((older as HTMLButtonElement).disabled).toBe(false);
    expect((screen.getByRole('button', { name: /Newer/ }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(older);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('partial last page shows the real page count and disables Older', () => {
    renderHistory({ executions: execs(3, 21), completed: 23, page: 3 });
    expect(bodyRows()).toBe(3);
    expect(screen.getByTestId('history-page-label').textContent).toBe('Page 3 of 3');
    expect((screen.getByRole('button', { name: /Older/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: /Newer/ }) as HTMLButtonElement).disabled).toBe(false);
    expect(screen.queryByTestId('history-completed-note')).toBeNull();
  });

  it('exactly full single page has no pager', () => {
    renderHistory({ executions: execs(10), completed: 10 });
    expect(bodyRows()).toBe(10);
    expect(screen.queryByRole('button', { name: /Older/ })).toBeNull();
  });

  it('shows the empty state when there is no history', () => {
    renderHistory({ executions: [], completed: 0 });
    expect(screen.getByText('No executions recorded yet.')).toBeTruthy();
  });
});
