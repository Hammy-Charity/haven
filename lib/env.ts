// Environment. With no Supabase keys the app runs in DEMO MODE: sample data,
// a pretend sign-in, and nothing is saved or emailed. See .env.example.

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  /** Server only. Needed to create member accounts and send invites. Never expose to the browser. */
  supabaseSecret: process.env.SUPABASE_SECRET_KEY ?? "",
  resendKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "Givehall <hello@givehall.example>",
  /** Where new-application alerts go (your inbox). */
  adminEmail: process.env.ADMIN_EMAIL ?? "",
};

export const isDemo = !env.supabaseUrl || !env.supabaseKey;
