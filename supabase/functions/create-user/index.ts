import { corsHeaders, json, requireRole } from "../_shared/auth.ts";

// Admin accounts are never created here; AdminUsers blocks granting admin as well.
const ASSIGNABLE_ROLES = ["user", "moderator", "teacher", "senior_teacher"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const caller = await requireRole(req, ["admin"]);
    if (caller instanceof Response) return caller;
    const { admin } = caller;

    const { email, password, full_name, role = "user" } = await req.json();
    if (!email || !password || !full_name) return json({ error: "Thiếu email, mật khẩu hoặc họ tên" }, 400);
    if (!ASSIGNABLE_ROLES.includes(role)) return json({ error: "Vai trò không hợp lệ" }, 400);

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    });
    if (error) return json({ error: error.message }, 400);

    // handle_new_user creates the profile and the default 'user' role.
    if (role !== "user") {
      const { error: roleError } = await admin.from("user_roles").insert({ user_id: data.user.id, role });
      if (roleError) return json({ error: `Đã tạo tài khoản nhưng chưa gán được vai trò: ${roleError.message}` }, 500);
    }
    return json({ user: { id: data.user.id, email: data.user.email } });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
