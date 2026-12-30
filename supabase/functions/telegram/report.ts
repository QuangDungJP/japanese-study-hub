export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));

export interface ReportData {
  title: string;
  date: string;
  attempts: { score: number | null; total: number | null }[];
  homework: number;
  ungraded: number;
  sessions: { name: string; time: string; topic: string | null }[];
  inactive: string[];
}

export function averagePercent(attempts: ReportData["attempts"]): number | null {
  const scored = attempts.filter((a) => a.score != null && a.total);
  if (!scored.length) return null;
  return Math.round(scored.reduce((sum, a) => sum + (a.score! / a.total!) * 100, 0) / scored.length);
}

export function buildReport(d: ReportData): string {
  const avg = averagePercent(d.attempts);
  const lines = [
    `<b>📊 ${esc(d.title)}</b> · ${esc(d.date)}`,
    "",
    `Bài thi nộp trong 24 giờ: <b>${d.attempts.length}</b>${avg === null ? "" : ` (trung bình ${avg}%)`}`,
    `Bài tập nộp trong 24 giờ: <b>${d.homework}</b>`,
    `Bài đang chờ chấm: <b>${d.ungraded}</b>`,
    "",
    d.sessions.length ? "<b>Lịch học hôm nay</b>" : "Hôm nay không có buổi học.",
    ...d.sessions.slice(0, 15).map((s) => `• ${esc(s.time.slice(0, 5))} ${esc(s.name)}${s.topic ? ` – ${esc(s.topic)}` : ""}`),
  ];
  if (d.inactive.length) {
    const more = d.inactive.length > 15 ? ` và ${d.inactive.length - 15} bạn khác` : "";
    lines.push("", `<b>Vắng học tập từ 7 ngày (${d.inactive.length})</b>`, esc(d.inactive.slice(0, 15).join(", ")) + more);
  }
  return lines.join("\n");
}
