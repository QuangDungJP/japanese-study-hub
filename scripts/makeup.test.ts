import test from 'node:test';
import assert from 'node:assert/strict';
import { attendanceOf, makeupSummary } from '../src/lib/makeup.ts';

const sessions = [
  { id: 'a', session_date: '2026-12-01', status: 'completed' },
  { id: 'b', session_date: '2026-12-03', status: 'completed' },
  { id: 'm', session_date: '2026-12-05', status: 'completed', is_makeup: true },
];

test('an absence is owed until a makeup session is attended', () => {
  const absent = [{ session_date: '2026-12-01', status: 'absent' }, { session_id: 'b', session_date: '2026-12-03', status: 'excused' }];
  assert.deepEqual(makeupSummary(sessions, absent), { missed: 2, madeUp: 0, owed: 2 });
  assert.deepEqual(makeupSummary(sessions, [...absent, { session_id: 'm', session_date: '2026-12-05', status: 'late' }]), { missed: 2, madeUp: 1, owed: 1 });
});

test('missing a makeup session does not add another debt, extra ones do not go negative', () => {
  assert.equal(makeupSummary(sessions, [{ session_id: 'm', session_date: '2026-12-05', status: 'absent' }]).owed, 0);
  assert.equal(makeupSummary(sessions, [{ session_id: 'm', session_date: '2026-12-05', status: 'present' }]).owed, 0);
});

test('two sessions on one day keep their own records', () => {
  const records = [{ session_id: 'x', session_date: '2026-12-01', status: 'present' }];
  assert.equal(attendanceOf({ id: 'a', session_date: '2026-12-01' }, records), undefined);
});
