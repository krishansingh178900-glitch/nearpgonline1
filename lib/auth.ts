import { createSupabaseBrowserClient } from "@/lib/supabase/client";

/**
 * Authenticate an admin user via Supabase Auth and verify admin_users membership.
 */
export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    return {
      ok: false,
      error:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: error?.message ?? "Invalid email or password.",
    };
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "This account does not have admin access.",
    };
  }

  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  const supabase = createSupabaseBrowserClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
}
