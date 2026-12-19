import type { Clause, Contract, ReviewOutcome, RiskLevel } from '@auditmind/shared-types';
import { boundedRiskScore } from './dashboard';
import { reviewLabel, reviewLabels } from './review';

const RISK_ORDER: RiskLevel[] = ['critical', 'high', 'medium', 'low'];

/** Count clauses per risk level, in critical-first order. The lookup is
 * guarded against prototype keys: clause rows arrive from the API, so an
 * unexpected level such as "toString" must be ignored, not counted, or
 * `counts["toString"] += 1` on a plain object would corrupt the counts
 * with a coerced function string instead. */
export function countByRisk(clauses: Clause[]): Record<RiskLevel, number> {
  const counts: Record<RiskLevel, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const clause of clauses) {
    if (Object.prototype.hasOwnProperty.call(counts, clause.riskLevel)) counts[clause.riskLevel] += 1;
  }
  return counts;
}

function clauseHeading(clause: Clause): string {
  const number = clause.number ? `${clause.number}: ` : '';
  return `## ${number}${clause.title}`;
}

/** Risk order for report sections: critical first, and a level this build
 * does not know sorts last rather than vanishing. */
function riskRank(level: string): number {
  const index = RISK_ORDER.indexOf(level as RiskLevel);
  return index === -1 ? RISK_ORDER.length : index;
}

const DECISION_ORDER: ReviewOutcome[] = ['accepted', 'revise', 'escalate'];

export type DecisionCount = { outcome: string; label: string; count: number };

/**
 * Decisions recorded per outcome, in the fixed order above, then any outcome
 * this build does not know (for example one saved by a newer deployment)
 * under its own stored word, so a report never drops a decision it cannot
 * name. A Map is used deliberately: an unexpected outcome such as
 * "toString" stays a plain key instead of colliding with Object.prototype.
 */
export function countByDecision(clauses: Clause[]): DecisionCount[] {
  const counts = new Map<string, number>();
  for (const clause of clauses) {
    const outcome = clause.review?.outcome;
    if (!outcome) continue;
    counts.set(outcome, (counts.get(outcome) ?? 0) + 1);
  }
  const known = DECISION_ORDER.filter((outcome) => counts.has(outcome)).map((outcome) => ({
    outcome,
    label: reviewLabels[outcome],
    count: counts.get(outcome)!,
  }));
  const other = [...counts.keys()]
    .filter((outcome) => !DECISION_ORDER.includes(outcome as ReviewOutcome))
    .sort()
    .map((outcome) => ({ outcome, label: outcome, count: counts.get(outcome)! }));
  return [...known, ...other];
}

/** File-safe name for the downloaded report, e.g. `auditmind-report-nda-2026-11-20.md`. */
export function reportFileName(contract: Contract, generatedAt = new Date()): string {
  const slug = contract.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'contract';
  const date = generatedAt.toISOString().slice(0, 10);
  return `auditmind-report-${slug}-${date}.md`;
}

/**
 * One line saying the reading had not finished when the report was made, or
 * null when it had. A reader has to know that a missing clause may simply not
 * have been read yet, rather than absent from the agreement.
 */
export function unfinishedReadingNote(contract: Pick<Contract, 'status'>): string | null {
  switch (contract.status) {
    case 'completed':
      return null;
    case 'processing':
      return 'Reading not finished: this report was exported while the contract was still being read, so clauses may be missing.';
    case 'failed':
      return 'Reading failed: this report was exported after the reading failed, so clauses may be missing.';
    default:
      return `Reading status: ${contract.status}. This report was exported before the reading finished, so clauses may be missing.`;
  }
}

/**
 * Build a plain-text Markdown review report from the contract and its clauses.
 * Pure function: no network, no storage, no invented content — every line
 * comes from the contract record or the read clauses themselves.
 */
export function buildReportMarkdown(
  contract: Contract,
  clauses: Clause[],
  generatedAt = new Date(),
): string {
  const counts = countByRisk(clauses);
  const score = boundedRiskScore(contract.overallRiskScore);
  const lines: string[] = [
    `# Contract Review: ${contract.name}`,
    '',
    `Generated ${generatedAt.toISOString().slice(0, 10)} by AuditMind.`,
    '',
  ];

  // The export button works before the reading finishes, and a report that
  // silently omitted clauses would read as a complete review of the
  // agreement. A contract that is not completed says so before any finding.
  const unfinished = unfinishedReadingNote(contract);
  if (unfinished) lines.push(unfinished, '');

  lines.push(
    `Overall: ${score === null ? 'Unavailable' : `${score} / 100`}`,
    '',
    '## Summary',
    '',
    `- Clauses read: ${clauses.length}`,
    `- Decisions recorded: ${clauses.filter((clause) => clause.review).length} of ${clauses.length}`,
    ...RISK_ORDER.map(
      (level) => `- ${level[0].toUpperCase()}${level.slice(1)}: ${counts[level]}`,
    ),
    '',
  );

  // Decisions are summarised before the clause text: a reader of the file
  // needs to know what the reviewer decided, and what still needs legal
  // attention, before reading every clause. Omitted when nothing is decided.
  const decisions = countByDecision(clauses);
  if (decisions.length > 0) {
    lines.push('## Decisions', '');
    for (const entry of decisions) lines.push(`- ${entry.label}: ${entry.count}`);
    const notAccepted = clauses
      .filter((clause) => clause.review && clause.review.outcome !== 'accepted')
      .sort((a, b) => riskRank(a.riskLevel) - riskRank(b.riskLevel)
        || (a.number ?? '').localeCompare(b.number ?? '')
        || a.id.localeCompare(b.id));
    if (notAccepted.length > 0) {
      lines.push('', 'Needs attention:', '');
      for (const clause of notAccepted) {
        lines.push(`- ${clause.number ? `${clause.number}: ` : ''}${clause.title} (${clause.riskLevel}) - ${reviewLabel(clause.review!.outcome)}`);
      }
    }
    lines.push('');
  }

  // Clauses still waiting for a reviewer, riskiest first, so a reader of the
  // file sees what is unresolved before the full clause text. Omitted when
  // every clause has a decision, and never lists a clause with an unknown level.
  const undecided = clauses
    .filter((clause) => !clause.review && RISK_ORDER.includes(clause.riskLevel))
    .sort((a, b) => RISK_ORDER.indexOf(a.riskLevel) - RISK_ORDER.indexOf(b.riskLevel));
  if (undecided.length > 0) {
    lines.push('## Awaiting a decision', '');
    for (const clause of undecided) {
      lines.push(`- ${clause.number ? `${clause.number}: ` : ''}${clause.title} (${clause.riskLevel})`);
    }
    lines.push('');
  }

  if (clauses.length === 0) {
    lines.push('No clause results are available for this contract.', '');
  } else {
    for (const clause of clauses) {
      lines.push(
        clauseHeading(clause),
        '',
        `Level: ${clause.riskLevel}`,
        '',
      );
      // The evidence behind the tier, when the pipeline stored it — never
      // invented for clauses read before it was recorded.
      if (clause.matchedTerms && clause.matchedTerms.length > 0) {
        lines.push(`This part matches: ${clause.matchedTerms.join(', ')}`, '');
      }
      lines.push(
        clause.text,
        '',
        `Why it matters: ${clause.riskExplanation}`,
        '',
      );
      if (clause.suggestedRedline) {
        lines.push(`Suggested revision: ${clause.suggestedRedline}`, '');
      }
      if (clause.review) {
        lines.push(`Review decision: ${reviewLabel(clause.review.outcome)}`, '');
        if (clause.review.note) {
          lines.push('Reviewer note', '', ...clause.review.note.split(/\r?\n/).map((line) => `> ${line}`), '');
        }
      }
    }
  }

  lines.push(
    '---',
    '',
    'Findings need legal review. This report is not legal advice.',
    '',
  );
  return lines.join('\n');
}
