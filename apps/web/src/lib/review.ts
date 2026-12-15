import type { Clause, Contract, ReviewOutcome } from '@auditmind/shared-types';

export const reviewLabels: Record<ReviewOutcome, string> = {
  accepted: 'Accept as written',
  revise: 'Request revision',
  escalate: 'Escalate',
};

/** Label for a stored review decision. Rows arrive from the API, so an
 * outcome outside the current three (for example, one saved by a newer
 * deployment) must render as the stored word itself, never as
 * "undefined" in the clause list or a downloaded report. */
export function reviewLabel(outcome: string): string {
  return Object.prototype.hasOwnProperty.call(reviewLabels, outcome)
    ? reviewLabels[outcome as ReviewOutcome]
    : outcome;
}

/** The clause a link names, or undefined when that id is not in this review.
 * No clause id at all falls back to the first clause. A specific id that
 * matches nothing must NOT fall back to the first one: the review panel would
 * then be acting on a different clause than the address bar names, and a
 * decision recorded from a stale or bookmarked link could land on the wrong
 * clause. Callers fall back deliberately and fix the URL. */
export function findReviewClause(clauses: Clause[], id: string | null): Clause | undefined {
  if (!id) return clauses[0];
  return clauses.find((clause) => clause.id === id);
}

export function nextUndecided(clauses: Clause[], currentId: string | undefined) {
  const start = clauses.findIndex((clause) => clause.id === currentId) + 1;
  return clauses.slice(start).find((clause) => !clause.review)
    ?? clauses.slice(0, start).find((clause) => !clause.review && clause.id !== currentId);
}

export function reviewQueueState(contract: Contract) {
  if (contract.status !== 'completed') return 'analysis';
  const { total = 0, decided = 0 } = contract.reviewProgress ?? {};
  return total > 0 && decided >= total ? 'reviewed' : 'to-review';
}

export async function readClausePages(fetchPage: (offset: number, limit: number) => Promise<Clause[]>) {
  const clauses: Clause[] = [];
  // The parser can produce up to 500 clauses. Existing API callers retain a 50-row default.
  const pageSize = 100;
  for (let offset = 0; offset < 500; offset += pageSize) {
    const page = await fetchPage(offset, pageSize);
    clauses.push(...page);
    if (page.length < pageSize) break;
  }
  return clauses;
}
