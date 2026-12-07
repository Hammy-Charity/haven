import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

/** Supabase client acting as the signed-in user (row level security applies). */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the proxy refreshes the session instead.
        }
      },
    },
  });
}

/**
 * Service client that bypasses row level security. Server only, and only after
 * checking the caller is an admin: used to create member accounts and invites.
 */
export function createAdminClient() {
  if (!env.supabaseSecret) throw new Error("SUPABASE_SECRET_KEY is not set");
  return createPlainClient(env.supabaseUrl, env.supabaseSecret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
