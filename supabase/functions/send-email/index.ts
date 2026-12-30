import { corsHeaders, json, requireRole, STAFF_ROLES } from "../_shared/auth.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const caller = await requireRole(req, STAFF_ROLES);
    if (caller instanceof Response) return caller;

    const key = Deno.env.get("RESEND_API_KEY");
    // Resend only delivers to other people from a verified domain, so there is no fallback sender.
    const from = Deno.env.get("RESEND_FROM");
    if (!key || !from) return json({ error: "Chưa cấu hình RESEND_API_KEY / RESEND_FROM" }, 503);

    const { to, subject, html, replyTo } = await req.json();
    const recipients = (Array.isArray(to) ? to : [to]).filter((e) => typeof e === "string" && e.includes("@"));
    if (!recipients.length || recipients.length > 50 || !subject || !html) {
      return json({ error: "Dữ liệu email không hợp lệ" }, 400);
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ from, to: recipients, subject, html, reply_to: replyTo }),
    });
    const data = await res.json();
    if (!res.ok) return json({ error: data.message || "Resend từ chối gửi" }, 502);
    return json({ id: data.id });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
