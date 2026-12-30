interface HealthInput {
  roles: { user_id: string; role: string }[];
  enrollments: { student_id: string; class_id: string }[];
  progress: { user_id: string; last_activity_date: string | null }[];
  classes: { id: string; approval_status: string }[];
  pastSessions: { class_id: string; session_date: string }[];
  attendance: { class_id: string | null; session_date: string }[];
}

const STAFF = ['admin', 'moderator', 'teacher', 'senior_teacher', 'super_admin'];

/** Counts what an admin has to act on. `cutoff` is the oldest YYYY-MM-DD that still counts as recently active. */
export function computeHealth(d: HealthInput, cutoff: string) {
  const staff = new Set(d.roles.filter((r) => STAFF.includes(r.role)).map((r) => r.user_id));
  const students = [...new Set(d.roles.map((r) => r.user_id))].filter((id) => !staff.has(id));
  const enrolled = new Set(d.enrollments.map((e) => e.student_id));
  const active = new Set(d.progress.filter((p) => p.last_activity_date && p.last_activity_date >= cutoff).map((p) => p.user_id));
  const filled = new Set(d.enrollments.map((e) => e.class_id));
  // Matched by class and day: many attendance rows carry no session_id.
  const marked = new Set(d.attendance.map((a) => `${a.class_id}|${a.session_date}`));
  return {
    students: students.length,
    activeStudents: students.filter((id) => active.has(id)).length,
    withoutClass: students.filter((id) => !enrolled.has(id)).length,
    inactive: students.filter((id) => enrolled.has(id) && !active.has(id)).length,
    pendingClasses: d.classes.filter((c) => c.approval_status === 'pending').length,
    emptyClasses: d.classes.filter((c) => !filled.has(c.id)).length,
    unmarkedSessions: d.pastSessions.filter((s) => !marked.has(`${s.class_id}|${s.session_date}`)).length,
  };
}
