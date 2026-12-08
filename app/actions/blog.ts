"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { isDemo } from "@/lib/env";
import { can } from "@/lib/permissions";
import { logAction } from "@/lib/store";
import { createClient } from "@/lib/supabase/server";

export type PostState = { ok?: boolean; message?: string };
const s = (f: FormData, k: string, max = 40000) => String(f.get(k) ?? "").trim().slice(0, max);
const slugify = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

/** Create or update a post. "intent" is draft (save), publish or unpublish. */
export async function savePost(_prev: PostState, form: FormData): Promise<PostState> {
  const me = await requireAdmin();
  if (!can(me.role, "writeBlog")) return { message: "Only owners and staff can write blog posts." };
  const id = s(form, "id");
  const title = s(form, "title", 160);
  const intent = s(form, "intent");
  if (title.length < 3) return { message: "Give the post a title." };
  const slug = slugify(s(form, "slug", 90) || title);
  if (slug.length < 3) return { message: "The web address needs at least three letters or numbers." };
  if (intent === "publish" && s(form, "body").length < 40) return { message: "Write a little more before publishing." };
  if (isDemo) return { ok: true, message: "Demo mode: nothing was saved. With Supabase connected this goes on the blog." };

  const sb = await createClient();
  const row: Record<string, unknown> = {
    title,
    slug,
    excerpt: s(form, "excerpt", 400),
    body: s(form, "body"),
    cover_scene: s(form, "coverScene", 30) || "community",
    author_name: s(form, "authorName", 80) || "The Givehall team",
    updated_at: new Date().toISOString(),
  };
  if (intent === "publish") {
    row.status = "published";
    row.published_at = s(form, "publishedAt") || new Date().toISOString();
  } else if (intent === "unpublish") {
    row.status = "draft";
  }

  const res = id
    ? await sb.from("blog_posts").update(row).eq("id", id).select("id, slug").single()
    : await sb.from("blog_posts").insert({ ...row, created_by: me.userId }).select("id, slug").single();
  if (res.error) return { message: res.error.code === "23505" ? "Another post already uses that web address. Change it and try again." : `Could not save: ${res.error.message}` };

  await logAction({ userId: me.userId, name: me.name }, intent === "publish" ? "published the blog post" : intent === "unpublish" ? "unpublished the blog post" : "saved the blog post", title);
  revalidatePath("/blog");
  revalidatePath(`/blog/${res.data.slug}`);
  revalidatePath("/admin/blog");
  if (!id) redirect(`/admin/blog/${res.data.id}?saved=1`);
  return { ok: true, message: intent === "publish" ? "Published. It's live on the blog." : intent === "unpublish" ? "Moved back to drafts." : "Saved." };
}

export async function deletePost(form: FormData) {
  const me = await requireAdmin();
  if (!can(me.role, "writeBlog") || isDemo) redirect("/admin/blog");
  const sb = await createClient();
  const { data } = await sb.from("blog_posts").delete().eq("id", s(form, "id")).select("title").maybeSingle();
  if (data) await logAction({ userId: me.userId, name: me.name }, "deleted the blog post", data.title);
  revalidatePath("/blog");
  redirect("/admin/blog");
}
