import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { Contract } from '@auditmind/shared-types';
import { buildTrendData, countByRiskBucket, countHighRiskCompleted, filterContracts, hasActiveFilters, matchesRiskFilter, riskBucket } from './dashboard';

const contract = (
  overrides: Partial<Pick<Contract, 'status' | 'createdAt' | 'overallRiskScore'>>,
): Pick<Contract, 'status' | 'createdAt' | 'overallRiskScore'> => ({
  status: 'completed',
  createdAt: '2026-11-20T00:00:00.000Z',
  overallRiskScore: 50,
  ...overrides,
});

describe('riskBucket', () => {
  it('uses the same thresholds as the distribution chart', () => {
    assert.equal(riskBucket(100), 'critical');
    assert.equal(riskBucket(75), 'critical');
    assert.equal(riskBucket(74), 'high');
    assert.equal(riskBucket(50), 'high');
    assert.equal(riskBucket(49), 'medium');
    assert.equal(riskBucket(25), 'medium');
    assert.equal(riskBucket(24), 'low');
    assert.equal(riskBucket(0), 'low');
  });

  it('treats a missing or non-finite score as the unreviewed placeholder, never as a real tier', () => {
    assert.equal(riskBucket(Number.NaN), 'low');
    assert.equal(riskBucket(Number.POSITIVE_INFINITY), 'low');
  });
});

describe('buildTrendData', () => {
  // Fixed "now" so month buckets are deterministic.
  const now = new Date(2026, 10, 21); // 21 Nov 2026

  it('averages completed contracts per month over the last six months', () => {
    const points = buildTrendData(
      [
        contract({ createdAt: '2026-11-05T00:00:00.000Z', overallRiskScore: 80 }),
        contract({ createdAt: '2026-11-15T00:00:00.000Z', overallRiskScore: 60 }),
        contract({ createdAt: '2026-10-02T00:00:00.000Z', overallRiskScore: 30 }),
      ],
      now,
    );
    assert.deepEqual(points.map((p) => p.name), ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov']);
    assert.equal(points[4].avgRisk, 30);
    assert.equal(points[5].avgRisk, 70);
  });

  it('leaves a null gap for months with no completed contracts instead of plotting zero risk', () => {
    const points = buildTrendData(
      [contract({ createdAt: '2026-11-05T00:00:00.000Z', overallRiskScore: 80 })],
      now,
    );
    assert.deepEqual(
      points.map((p) => p.avgRisk),
      [null, null, null, null, null, 80],
    );
  });

  it('excludes processing and failed contracts, whose scores are placeholders', () => {
    const points = buildTrendData(
      [
        contract({ status: 'processing', createdAt: '2026-11-05T00:00:00.000Z', overallRiskScore: 0 }),
        contract({ status: 'failed', createdAt: '2026-11-05T00:00:00.000Z', overallRiskScore: 0 }),
      ],
      now,
    );
    assert.deepEqual(points.map((p) => p.avgRisk), [null, null, null, null, null, null]);
  });

  it('skips contracts with a missing or unparseable date instead of filing them under the current month', () => {
    const points = buildTrendData(
      [
        contract({ createdAt: 'not-a-date', overallRiskScore: 90 }),
        contract({ createdAt: '', overallRiskScore: 90 }),
      ],
      now,
    );
    assert.deepEqual(points.map((p) => p.avgRisk), [null, null, null, null, null, null]);
  });

  it('buckets across the year boundary', () => {
    const january = new Date(2027, 0, 15);
    const points = buildTrendData(
      [contract({ createdAt: '2026-12-20T00:00:00.000Z', overallRiskScore: 40 })],
      january,
    );
    assert.deepEqual(points.map((p) => p.name), ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan']);
    assert.equal(points[4].avgRisk, 40);
    assert.equal(points[5].avgRisk, null);
  });
});

describe('countHighRiskCompleted', () => {
  it('counts completed high and critical contracts, matching the card caption "of N analysed"', () => {
    assert.equal(
      countHighRiskCompleted([
        contract({ overallRiskScore: 90 }),
        contract({ overallRiskScore: 60 }),
        contract({ overallRiskScore: 30 }),
        contract({ overallRiskScore: 10 }),
      ]),
      2,
    );
  });

  it('never counts an unreviewed contract, even one carrying a high score', () => {
    assert.equal(
      countHighRiskCompleted([
        contract({ status: 'processing', overallRiskScore: 90 }),
        contract({ status: 'failed', overallRiskScore: 80 }),
        contract({ status: 'processing', overallRiskScore: 0 }),
      ]),
      0,
    );
  });
});

describe('countByRiskBucket', () => {
  it('counts each bucket and keeps unreviewed contracts out of Low', () => {
    assert.deepEqual(
      countByRiskBucket([
        contract({ overallRiskScore: 90 }),
        contract({ overallRiskScore: 60 }),
        contract({ overallRiskScore: 30 }),
        contract({ overallRiskScore: 10 }),
        // A processing contract still carries its placeholder score of 0:
        // it must not inflate the Low bar.
        contract({ status: 'processing', overallRiskScore: 0 }),
        contract({ status: 'failed', overallRiskScore: 0 }),
      ]),
      { critical: 1, high: 1, medium: 1, low: 1 },
    );
  });

  it('never counts an unreviewed contract in any bucket, even one carrying a high score', () => {
    assert.deepEqual(
      countByRiskBucket([
        contract({ status: 'processing', overallRiskScore: 90 }),
        contract({ status: 'failed', overallRiskScore: 80 }),
        contract({ status: 'processing', overallRiskScore: 40 }),
      ]),
      { critical: 0, high: 0, medium: 0, low: 0 },
    );
  });
});

describe('matchesRiskFilter', () => {
  it('matches a completed contract in its own bucket and nothing else', () => {
    assert.equal(matchesRiskFilter(contract({ overallRiskScore: 80 }), 'critical'), true);
    assert.equal(matchesRiskFilter(contract({ overallRiskScore: 80 }), 'high'), false);
    assert.equal(matchesRiskFilter(contract({ overallRiskScore: 80 }), 'all'), true);
  });

  it('never matches an unreviewed contract under any risk level', () => {
    // A processing contract's placeholder score of 0 used to list it
    // under Low, as if it had been reviewed and found safe.
    assert.equal(matchesRiskFilter(contract({ status: 'processing', overallRiskScore: 0 }), 'low'), false);
    assert.equal(matchesRiskFilter(contract({ status: 'processing', overallRiskScore: 90 }), 'critical'), false);
    assert.equal(matchesRiskFilter(contract({ status: 'failed', overallRiskScore: 60 }), 'high'), false);
    assert.equal(matchesRiskFilter(contract({ status: 'processing', overallRiskScore: 0 }), 'all'), true);
  });
});

describe('dashboard score handling', () => {
  it('skips invalid trend scores and clamps each finite score before averaging', () => {
    const now = new Date(2026, 10, 21);
    const points = buildTrendData([
      contract({ createdAt: '2026-08-20T12:00:00Z', overallRiskScore: -40 }),
      contract({ createdAt: '2026-09-20T12:00:00Z', overallRiskScore: 150 }),
      contract({ createdAt: '2026-10-20T12:00:00Z', overallRiskScore: NaN }),
      contract({ overallRiskScore: Infinity }),
      contract({ overallRiskScore: 60 }),
    ], now);
    assert.deepEqual(points.slice(-4).map(({ avgRisk }) => avgRisk), [0, 100, null, 60]);
  });
});

const listContract = (overrides: Partial<Contract>): Contract => ({
  id: overrides.id ?? 'c1',
  userId: 'u1',
  name: overrides.name ?? 'Contract',
  filePath: '/tmp/file.pdf',
  status: overrides.status ?? 'completed',
  overallRiskScore: overrides.overallRiskScore ?? 30,
  createdAt: overrides.createdAt ?? '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...overrides,
});

const noFilters = { queue: 'all', query: '', status: 'all', risk: 'all', sort: 'date-desc' } as const;

describe('filterContracts', () => {
  const contracts = [
    listContract({ id: 'a', name: 'Alpha MSA', overallRiskScore: 80, createdAt: '2026-12-01T00:00:00.000Z' }),
    listContract({ id: 'b', name: 'Beta NDA', overallRiskScore: 20, createdAt: '2026-12-02T00:00:00.000Z',
      reviewProgress: { total: 3, decided: 3 } }),
    listContract({ id: 'c', name: 'Gamma lease', overallRiskScore: 55, createdAt: '2026-12-03T00:00:00.000Z',
      status: 'processing' }),
  ];

  it('returns every contract newest first when nothing is set', () => {
    assert.deepEqual(filterContracts(contracts, { ...noFilters }).map((c) => c.id), ['c', 'b', 'a']);
  });

  it('filters by the review queue', () => {
    assert.deepEqual(filterContracts(contracts, { ...noFilters, queue: 'to-review' }).map((c) => c.id), ['a']);
    assert.deepEqual(filterContracts(contracts, { ...noFilters, queue: 'reviewed' }).map((c) => c.id), ['b']);
    // A contract still being read is in the analysis queue, not to-review.
    assert.deepEqual(filterContracts(contracts, { ...noFilters, queue: 'analysis' }).map((c) => c.id), ['c']);
  });

  it('filters by name, status and risk, and combines them', () => {
    assert.deepEqual(filterContracts(contracts, { ...noFilters, query: 'nda' }).map((c) => c.id), ['b']);
    assert.deepEqual(filterContracts(contracts, { ...noFilters, status: 'processing' }).map((c) => c.id), ['c']);
    assert.deepEqual(filterContracts(contracts, { ...noFilters, risk: 'critical' }).map((c) => c.id), ['a']);
    // A risk level only applies to a finished analysis, so the contract still
    // being read is never listed under one however its name matches.
    assert.deepEqual(
      filterContracts(contracts, { ...noFilters, query: 'a', risk: 'high' }).map((c) => c.id),
      [],
    );
    assert.deepEqual(
      filterContracts(contracts, { ...noFilters, query: 'beta', risk: 'low' }).map((c) => c.id),
      ['b'],
    );
  });

  it('sorts by risk and name as asked', () => {
    assert.deepEqual(filterContracts(contracts, { ...noFilters, sort: 'risk-desc' }).map((c) => c.id), ['a', 'c', 'b']);
    assert.deepEqual(filterContracts(contracts, { ...noFilters, sort: 'risk-asc' }).map((c) => c.id), ['b', 'c', 'a']);
    assert.deepEqual(filterContracts(contracts, { ...noFilters, sort: 'name-asc' }).map((c) => c.id), ['a', 'b', 'c']);
  });
});

describe('hasActiveFilters', () => {
  it('counts a queue-only filter as active', () => {
    // The queue used to be left out of this check, which hid Clear filters and
    // Show all contracts exactly when an empty queue needed them.
    assert.equal(hasActiveFilters({ ...noFilters, queue: 'to-review' }), true);
  });

  it('is false for the untouched list and true for every other filter', () => {
    assert.equal(hasActiveFilters(noFilters), false);
    assert.equal(hasActiveFilters({ ...noFilters, query: '  ' }), false);
    assert.equal(hasActiveFilters({ ...noFilters, query: 'nda' }), true);
    assert.equal(hasActiveFilters({ ...noFilters, status: 'completed' }), true);
    assert.equal(hasActiveFilters({ ...noFilters, risk: 'high' }), true);
    assert.equal(hasActiveFilters({ ...noFilters, sort: 'name-asc' }), true);
  });
});
