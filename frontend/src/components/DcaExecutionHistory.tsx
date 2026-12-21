import type { DCAExecution } from '@/types';
import { historyPageLabel, paginateHistory } from '@/lib/historyPagination';

export interface DcaExecutionHistoryProps {
  /** Records returned for this page; may hold one extra probe record. */
  executions: DCAExecution[];
  /** `executions_completed` from the policy, shown as separate metadata. */
  completed: number;
  page: number;
  pageSize: number;
  error: string | null;
  onPageChange: (page: number) => void;
}

export function DcaExecutionHistory({
  executions,
  completed,
  page,
  pageSize,
  error,
  onPageChange,
}: DcaExecutionHistoryProps) {
  const { rows, hasNewer, hasOlder, pageCount, knownTotal } = paginateHistory(executions, page, pageSize);
  const showPager = !error && (hasNewer || hasOlder);
  const totalsDiffer = !error && knownTotal !== null && knownTotal !== completed;

  return (
    <section className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-heading font-bold text-text-primary">Execution History</h2>
        {showPager && (
          <span className="text-xs text-text-muted font-mono" data-testid="history-page-label">
            {historyPageLabel(page, pageCount)}
          </span>
        )}
      </div>

      {totalsDiffer && (
        <p className="text-xs text-text-muted mb-3" data-testid="history-completed-note">
          {completed} executions completed; {knownTotal} recorded in history.
        </p>
      )}

      {error && <p className="text-sm text-accent-red mb-3">{error}</p>}

      {!error && rows.length === 0 && (
        <p className="text-sm text-text-muted py-4 text-center border border-border rounded-lg bg-bg-card">
          No executions recorded yet.
        </p>
      )}

      {!error && rows.length > 0 && (
        <div className="border border-border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-bg-elevated">
              <tr className="text-left text-text-muted">
                <th className="px-3 py-2 font-medium">#</th>
                <th className="px-3 py-2 font-medium">Ledger</th>
                <th className="px-3 py-2 font-medium text-right">In</th>
                <th className="px-3 py-2 font-medium text-right">Out</th>
                <th className="px-3 py-2 font-medium text-right">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(record => (
                <tr key={record.index} className="border-t border-border">
                  <td className="px-3 py-2 font-mono text-text-primary">{record.index}</td>
                  <td className="px-3 py-2 font-mono text-text-muted">{record.ledger}</td>
                  <td className="px-3 py-2 font-mono text-text-primary text-right">
                    {record.amount_in}
                  </td>
                  <td className="px-3 py-2 font-mono text-text-primary text-right">
                    {record.amount_out}
                  </td>
                  <td className="px-3 py-2 font-mono text-text-muted text-right">
                    {record.remaining_budget}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showPager && (
        <div className="flex justify-between items-center mt-3">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={!hasNewer}
            className="px-3 py-1.5 rounded-lg border border-border text-sm text-text-muted hover:text-text-primary transition-colors disabled:opacity-40 disabled:hover:text-text-muted"
          >
            &larr; Newer
          </button>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={!hasOlder}
            className="px-3 py-1.5 rounded-lg border border-border text-sm text-text-muted hover:text-text-primary transition-colors disabled:opacity-40 disabled:hover:text-text-muted"
          >
            Older &rarr;
          </button>
        </div>
      )}
    </section>
  );
}
