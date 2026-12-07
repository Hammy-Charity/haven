"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { ok?: boolean; message?: string };
const DEMO_MSG = "Demo mode: nothing was saved. With Supabase connected this goes live on your website.";
const s = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").trim().slice(0, max);

async function orgId(slug: string) {
  const sb = await createClient();
  const { data } = await sb.from("organizations").select("id").eq("slug", slug).single();
  return { sb, id: data?.id as string | undefined };
}

export async function postUpdate(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireMember();
  const title = s(form, "title", 120);
  const body = s(form, "body", 2000);
  if (title.length < 3 || !body) return { message: "Give your update a title and a few words." };
  if (isDemo) return { ok: true, message: DEMO_MSG };

  const { sb, id } = await orgId(me.orgSlug);
  if (!id) return { message: "We couldn't find your organization." };

  let photo_path: string | null = null;
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > 5 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(photo.type)) {
      return { message: "Photos must be JPEG, PNG or WebP and under 5 MB." };
    }
    photo_path = `${id}/${Date.now()}.${photo.type.split("/")[1]}`;
    const up = await sb.storage.from("update-photos").upload(photo_path, photo, { contentType: photo.type });
    if (up.error) return { message: "The photo could not be uploaded. Try a smaller one." };
  }

  const { error } = await sb.from("impact_updates").insert({ org_id: id, title, body, photo_path, created_by: me.userId });
  if (error) return { message: "Could not post the update." };
  revalidatePath("/dashboard/updates");
  return { ok: true, message: "Posted. It is now on your website." };
}

export async function saveSettings(_prev: ActionState, form: FormData): Promise<ActionState> {
  const me = await requireMember();
  if (isDemo) return { ok: true, message: DEMO_MSG };
  const { sb, id } = await orgId(me.orgSlug);
  if (!id) return { message: "We couldn't find your organization." };
  const customDomain = s(form, "customDomain", 200).toLowerCase();
  const { error } = await sb.from("organizations").update({
    summary: s(form, "summary", 400),
    story: s(form, "story"),
    contact: { email: s(form, "email", 200), phone: s(form, "phone", 40), whatsapp: s(form, "whatsapp", 40), address: s(form, "address", 300) },
    template: s(form, "template", 40) || "newsprint",
    custom_domain: customDomain || null,
    // A database trigger marks a new or changed domain "pending" until Haven checks it.
  }).eq("id", id);
  if (error) return { message: "Could not save your changes." };
  revalidatePath("/dashboard/settings");
  return { ok: true, message: "Saved." };
}
