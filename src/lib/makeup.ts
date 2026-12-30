type SessionLike = { id: string; session_date: string; status?: string | null; is_makeup?: boolean | null };
type AttendanceLike = { session_id?: string | null; session_date: string; status: string };

export const isMakeup = (s?: SessionLike | null) => !!s && (s.is_makeup === true || s.status === 'makeup');
export const isMissed = (status: string) => status === 'absent' || status === 'excused' || status === 'excused_absence';
export const isAttended = (status: string) => status === 'present' || status === 'late';

/** The record of one session. Old records have no session_id, so those fall back to the date. */
export const attendanceOf = <A extends AttendanceLike>(session: SessionLike, records: A[]): A | undefined =>
  records.find((r) => r.session_id === session.id) ?? records.find((r) => !r.session_id && r.session_date === session.session_date);

/** One student: regular sessions missed, makeup sessions attended, and how many are still owed. */
export function makeupSummary(sessions: SessionLike[], records: AttendanceLike[]) {
  const sessionOf = (r: AttendanceLike) =>
    r.session_id ? sessions.find((s) => s.id === r.session_id) : sessions.find((s) => s.session_date === r.session_date && s.status !== 'cancelled');
  const missed = records.filter((r) => isMissed(r.status) && !isMakeup(sessionOf(r))).length;
  const attended = records.filter((r) => isAttended(r.status) && isMakeup(sessionOf(r))).length;
  const madeUp = Math.min(missed, attended);
  return { missed, madeUp, owed: missed - madeUp };
}
