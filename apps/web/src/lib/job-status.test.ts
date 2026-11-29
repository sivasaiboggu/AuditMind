import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Contract } from '@auditmind/shared-types';
import { jobStatusNotice } from './job-status';

function contract(overrides: Partial<Contract>): Contract {
  return {
    id: 'c1', userId: 'u1', title: 'Synthetic', filePath: 'synthetic.pdf',
    status: 'processing', createdAt: '2026-11-29', updatedAt: '2026-11-29',
    ...overrides,
  };
}

test('retry limit notice clamps the attempt count into 0..3 and floors it', () => {
  assert.match(jobStatusNotice(contract({ processingError: 'RETRY_LIMIT_REACHED', processingAttempts: 9 }))!, /after 3 attempts/);
  assert.match(jobStatusNotice(contract({ processingError: 'RETRY_LIMIT_REACHED', processingAttempts: 2.7 }))!, /after 2 attempts/);
  assert.match(jobStatusNotice(contract({ processingError: 'RETRY_LIMIT_REACHED' }))!, /after 0 attempts/);
});

test('storage retry notice shows the next attempt time only for a real date', () => {
  const at = '2026-11-29T15:30:00.000Z';
  const withTime = jobStatusNotice(contract({ processingError: 'STORAGE_RETRY_PENDING', processingAttempts: 1, nextRetryAt: at }))!;
  const expected = new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  assert.ok(withTime.endsWith(`Attempt 1 of 3; next automatic attempt after ${expected}.`));
  // An unparseable stored timestamp must not leak "Invalid Date" into the UI.
  const withoutTime = jobStatusNotice(contract({ processingError: 'STORAGE_RETRY_PENDING', processingAttempts: 2, nextRetryAt: 'not-a-date' }))!;
  assert.match(withoutTime, /Attempt 2 of 3; next automatic attempt\.$/);
  assert.doesNotMatch(withoutTime, /Invalid|NaN/);
});

test('incomplete analysis says no review is available', () => {
  assert.match(jobStatusNotice(contract({ processingError: 'ANALYSIS_INCOMPLETE' }))!, /No completed review is available/);
});

test('a plain processing contract reports its attempt only after one exists', () => {
  assert.equal(jobStatusNotice(contract({})), null);
  assert.match(jobStatusNotice(contract({ processingAttempts: 1 }))!, /^Processing attempt 1 of 3\.$/);
});

test('a healthy completed contract and an unknown error stay silent', () => {
  assert.equal(jobStatusNotice(contract({ status: 'completed' })), null);
  assert.equal(jobStatusNotice(contract({ status: 'completed', processingError: 'SOME_OTHER_CODE' })), null);
});
