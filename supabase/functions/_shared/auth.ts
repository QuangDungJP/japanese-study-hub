import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

export const STAFF_ROLES = ["admin", "senior_teacher", "teacher"];

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

export const adminClient = () =>
  createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

/** Returns the signed-in caller and their roles, or an error Response when they hold none of `allowed`. */
export async function requireRole(req: Request, allowed: string[]) {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const admin = adminClient();
  const { data: { user } } = await admin.auth.getUser(token);
  if (!user) return json({ error: "Chưa đăng nhập" }, 401);

  const { data, error } = await admin.from("user_roles").select("role").eq("user_id", user.id);
  if (error) return json({ error: "Không kiểm tra được quyền" }, 500);
  const roles = (data ?? []).map((r) => r.role as string);
  if (!roles.some((r) => allowed.includes(r))) return json({ error: "Không có quyền" }, 403);
  return { user, roles, admin };
}
