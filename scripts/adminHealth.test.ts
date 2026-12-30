import test from 'node:test';
import assert from 'node:assert/strict';
import { computeHealth } from '../src/lib/adminHealth.ts';

test('counts only what needs action', () => {
  const h = computeHealth({
    roles: [
      { user_id: 't', role: 'user' }, { user_id: 't', role: 'teacher' },
      { user_id: 'a', role: 'user' }, { user_id: 'b', role: 'user' }, { user_id: 'c', role: 'user' },
    ],
    enrollments: [{ student_id: 'a', class_id: '1' }, { student_id: 'b', class_id: '1' }],
    progress: [{ user_id: 'a', last_activity_date: '2026-12-29' }, { user_id: 'b', last_activity_date: null }],
    classes: [{ id: '1', approval_status: 'approved' }, { id: '2', approval_status: 'pending' }],
    pastSessions: [{ class_id: '1', session_date: '2026-12-20' }, { class_id: '1', session_date: '2026-12-22' }],
    attendance: [{ class_id: '1', session_date: '2026-12-20' }],
  }, '2026-12-23');
  assert.deepEqual(h, {
    students: 3, activeStudents: 1, withoutClass: 1, inactive: 1, pendingClasses: 1, emptyClasses: 1, unmarkedSessions: 1,
  });
});
