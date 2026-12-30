import { adminClient, corsHeaders, json, requireRole, STAFF_ROLES } from "../_shared/auth.ts";
import { buildReport, esc } from "./report.ts";

type Db = ReturnType<typeof adminClient>;
const DAY = 86_400_000;
const vnDate = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(d);

async function send(chatId: string, text: string) {
  const res = await fetch(`https://api.telegram.org/bot${Deno.env.get("TELEGRAM_BOT_TOKEN")}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  if (!res.ok) throw new Error((await res.json()).description ?? `Telegram ${res.status}`);
}

/** Throws on a database error so a failed read is never reported as "0". */
async function rows(query: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<any[]> {
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as any[]) ?? [];
}

async function adminIds(db: Db): Promise<string[]> {
  return (await rows(db.from("user_roles").select("user_id").eq("role", "admin"))).map((r) => r.user_id);
}

async function teacherIds(db: Db, classId: string): Promise<string[]> {
  const [cls, co] = await Promise.all([
    rows(db.from("classes").select("teacher_id").eq("id", classId)),
    rows(db.from("class_teachers").select("teacher_id").eq("class_id", classId)),
  ]);
  return [...cls, ...co].map((r) => r.teacher_id);
}

/** Loads the caller's own submission, so a student can never announce someone else's work or free text. */
async function loadSubmission(db: Db, userId: string, kind: string, id: string) {
  const one = async (table: string, select: string, col: string, owner: string) =>
    (await rows(db.from(table).select(select).eq(col, id).eq(owner, userId).order("submitted_at", { ascending: false }).limit(1)))[0];

  if (kind === "exam") {
    const r = await one("exam_attempts", "id, submitted_at, score, total, exams(title_vi, title, class_id)", "id", "student_id");
    if (!r?.submitted_at) return null;
    return { ref: r.id, at: r.submitted_at, label: "bài thi", title: r.exams.title_vi || r.exams.title, classId: r.exams.class_id, score: r.score != null ? `${r.score}/${r.total}` : null };
  }
  if (kind === "assignment") {
    // No foreign key between these two tables, so the assignment is a separate read.
    const [r, [a]] = await Promise.all([
      one("class_assignment_submissions", "id, submitted_at", "assignment_id", "student_id"),
      rows(db.from("class_assignments").select("title, class_id").eq("id", id)),
    ]);
    return r && a && { ref: r.id, at: r.submitted_at, label: "bài tập", title: a.title, classId: a.class_id, score: null };
  }
  if (kind === "exercise") {
    const r = await one("student_submissions", "id, submitted_at, exercises(title_vi, title, lessons(class_id))", "exercise_id", "user_id");
    return r && { ref: r.id, at: r.submitted_at, label: "bài tự luận", title: r.exercises.title_vi || r.exercises.title, classId: r.exercises.lessons?.class_id, score: null };
  }
  return null;
}

async function report(db: Db, title: string, classIds: string[] | null) {
  const since = new Date(Date.now() - DAY).toISOString();
  const today = vnDate();
  // "in" with an empty list matches nothing, which is right for a teacher without classes.
  const scope = <T extends { in: (c: string, v: string[]) => T }>(q: T, col: string) => (classIds ? q.in(col, classIds) : q);

  const [attempts, assignments, handedIn, sessions, members] = await Promise.all([
    rows(scope(db.from("exam_attempts").select("score, total, exams!inner(class_id)").gte("submitted_at", since) as any, "exams.class_id")),
    rows(scope(db.from("class_assignments").select("id") as any, "class_id")),
    // shortcut: PostgREST returns at most 1000 rows, page this once a day's homework plus the ungraded pile nears that
    rows(db.from("class_assignment_submissions").select("assignment_id, status, submitted_at").or(`submitted_at.gte.${since},status.eq.submitted`)),
    rows(scope(db.from("class_sessions").select("start_time, topic, class_id, classes(name_vi)").eq("session_date", today).neq("status", "cancelled").order("start_time") as any, "class_id")),
    rows(scope(db.from("class_students").select("student_id").eq("status", "active") as any, "class_id")),
  ]);

  const ours = new Set(assignments.map((a) => a.id));
  const homework = handedIn.filter((h) => ours.has(h.assignment_id));

  const students = [...new Set(members.map((m) => m.student_id))];
  const [progress, profiles] = students.length
    ? await Promise.all([
      rows(db.from("user_progress").select("user_id, last_activity_date").in("user_id", students)),
      rows(db.from("profiles").select("user_id, full_name").in("user_id", students)),
    ])
    : [[], []];
  const cutoff = vnDate(new Date(Date.now() - 7 * DAY));
  const active = new Set(progress.filter((p) => p.last_activity_date >= cutoff).map((p) => p.user_id));

  return buildReport({
    title,
    date: today,
    attempts,
    homework: homework.filter((h) => Date.parse(h.submitted_at) >= Date.now() - DAY).length,
    ungraded: homework.filter((h) => h.status === "submitted").length,
    sessions: sessions.map((s) => ({ name: s.classes?.name_vi ?? "", time: s.start_time, topic: s.topic })),
    inactive: profiles.filter((p) => !active.has(p.user_id)).map((p) => p.full_name || "Chưa đặt tên"),
  });
}

async function sendDailyReports(db: Db) {
  const [links, admins] = await Promise.all([rows(db.from("telegram_links").select("user_id, chat_id")), adminIds(db)]);
  const results = await Promise.allSettled(links.map(async (l) => {
    if (admins.includes(l.user_id)) return send(l.chat_id, await report(db, "Báo cáo toàn trung tâm", null));
    const [main, co] = await Promise.all([
      rows(db.from("classes").select("id").eq("teacher_id", l.user_id)),
      rows(db.from("class_teachers").select("class_id").eq("teacher_id", l.user_id)),
    ]);
    const ids = [...main.map((c) => c.id), ...co.map((c) => c.class_id)];
    if (ids.length) await send(l.chat_id, await report(db, "Báo cáo lớp của bạn", ids));
  }));
  const failed = results.filter((r) => r.status === "rejected") as PromiseRejectedResult[];
  failed.forEach((f) => console.error("telegram report:", f.reason));
  return { sent: results.length - failed.length, failed: failed.length };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    if (!Deno.env.get("TELEGRAM_BOT_TOKEN")) return json({ error: "Chưa cấu hình TELEGRAM_BOT_TOKEN" }, 503);
    const { action, kind, id } = await req.json();

    if (action === "daily_report") {
      const secret = Deno.env.get("CRON_SECRET");
      if (!secret || req.headers.get("x-cron-secret") !== secret) {
        const caller = await requireRole(req, ["admin"]);
        if (caller instanceof Response) return caller;
      }
      return json(await sendDailyReports(adminClient()));
    }

    if (action === "test") {
      const caller = await requireRole(req, STAFF_ROLES);
      if (caller instanceof Response) return caller;
      const [link] = await rows(caller.admin.from("telegram_links").select("chat_id").eq("user_id", caller.user.id));
      if (!link) return json({ error: "Chưa lưu Chat ID" }, 400);
      await send(link.chat_id, "✅ Đã kết nối thông báo Quang Dũng Nihongo.");
      return json({ sent: 1 });
    }

    if (action === "submission") {
      const caller = await requireRole(req, ["user", ...STAFF_ROLES]);
      if (caller instanceof Response) return caller;
      const db = caller.admin;
      const sub = await loadSubmission(db, caller.user.id, kind, id);
      if (!sub) return json({ error: "Không tìm thấy bài nộp" }, 404);

      const recipients = [...await adminIds(db), ...(sub.classId ? await teacherIds(db, sub.classId) : [])];
      const [links, cls, profile] = await Promise.all([
        rows(db.from("telegram_links").select("chat_id").in("user_id", recipients)),
        sub.classId ? rows(db.from("classes").select("name_vi").eq("id", sub.classId)) : [],
        rows(db.from("profiles").select("full_name").eq("user_id", caller.user.id)),
      ]);
      if (!links.length) return json({ sent: 0 });

      // One message per submission: the primary key rejects repeats, so nobody can spam teachers.
      const { error } = await db.from("telegram_sent").insert({ ref: `${kind}:${sub.ref}:${sub.at}` });
      if (error?.code === "23505") return json({ sent: 0 });
      if (error) throw new Error(error.message);

      const text = [
        `📝 <b>${esc(profile[0]?.full_name || "Học viên")}</b> vừa nộp ${sub.label}`,
        `<b>${esc(sub.title)}</b>`,
        cls[0] && `Lớp: ${esc(cls[0].name_vi)}`,
        sub.score && `Điểm: <b>${esc(sub.score)}</b>`,
      ].filter(Boolean).join("\n");
      const results = await Promise.allSettled([...new Set(links.map((l) => l.chat_id))].map((c) => send(c, text)));
      results.forEach((r) => r.status === "rejected" && console.error("telegram submission:", r.reason));
      return json({ sent: results.filter((r) => r.status === "fulfilled").length });
    }

    return json({ error: "Hành động không hợp lệ" }, 400);
  } catch (e) {
    console.error("telegram:", e);
    return json({ error: (e as Error).message }, 500);
  }
});
