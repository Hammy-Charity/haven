"use server";

import { env, isDemo } from "@/lib/env";
import { esc, sendEmail } from "@/lib/email";
import { createClient } from "@/lib/supabase/server";

export type ApplyState = { ok: boolean; message?: string; orgName?: string; email?: string; demo?: boolean };

const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);

/** Saves an application as "pending" and emails you an alert. */
export async function submitApplication(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  // Honeypot: real people never fill this hidden field.
  if (str(form, "website_url")) return { ok: true, orgName: "", email: "" };

  const a = {
    org_name: str(form, "orgName", 200),
    country: str(form, "country", 100),
    city: str(form, "city", 100),
    org_type: str(form, "orgType", 60),
    founded: str(form, "founded", 4) || null,
    registration: str(form, "registration", 200) || null,
    mission: str(form, "mission"),
    references_text: str(form, "references") || null,
    links: str(form, "links", 500) || null,
    preferred_subdomain: str(form, "subdomain", 40).toLowerCase() || null,
    own_domain: str(form, "ownDomain", 200).toLowerCase() || null,
    contact_name: str(form, "contactName", 200),
    role: str(form, "role", 100) || null,
    email: str(form, "email", 200).toLowerCase(),
    phone: str(form, "phone", 40),
    needs: form.getAll("needs").map(String).slice(0, 10),
    heard: str(form, "heard", 200) || null,
  };

  const missing = !a.org_name || !a.country || !a.city || !a.org_type || a.mission.length < 40 || !a.contact_name || !a.phone;
  if (missing || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email) || form.get("consent") !== "on") {
    return { ok: false, message: "Please fill in every field marked * (the description needs at least 40 characters)." };
  }

  if (isDemo) return { ok: true, orgName: a.org_name, email: a.email, demo: true };

  const sb = await createClient();
  const { error } = await sb.from("applications").insert(a);
  if (error) {
    console.error("Application insert failed", error);
    return { ok: false, message: "Something went wrong saving your application. Please try again in a few minutes." };
  }

  if (env.adminEmail) {
    await sendEmail({
      to: env.adminEmail,
      subject: `New application: ${a.org_name} (${a.city}, ${a.country})`,
      text: `${a.org_name} applied to join Givehall.\n\n${a.mission}\n\nContact: ${a.contact_name}, ${a.email}, ${a.phone}\n\nReview it in the admin area: /admin`,
      html: `<p><strong>${esc(a.org_name)}</strong> (${esc(a.city)}, ${esc(a.country)}) applied to join Givehall.</p><p>${esc(a.mission)}</p><p>Contact: ${esc(a.contact_name)}, ${esc(a.email)}, ${esc(a.phone)}</p><p>Review it in the admin area.</p>`,
    });
  }
  await sendEmail({
    to: a.email,
    subject: "We received your application to Givehall",
    text: `Thank you for applying, ${a.contact_name}. A person on our team will read your application for ${a.org_name} and contact you by email or WhatsApp to arrange a short conversation.`,
  });

  return { ok: true, orgName: a.org_name, email: a.email };
}
