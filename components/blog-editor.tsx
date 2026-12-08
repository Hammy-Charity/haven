"use client";

import { useActionState, useState } from "react";
import { deletePost, savePost, type PostState } from "@/app/actions/blog";
import { FormMessage } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import type { BlogPost } from "@/lib/types";

const scenes = [
  ["community", "Community gathering"], ["home", "A home"], ["reading", "Reading room"], ["school", "School"], ["portrait", "Portrait"],
];

export function BlogEditor({ post, saved }: { post?: BlogPost; saved?: boolean }) {
  const [state, action, pending] = useActionState<PostState, FormData>(savePost, saved ? { ok: true, message: "Saved as a draft." } : {});
  const [body, setBody] = useState(post?.body ?? "");
  const published = post?.status === "published";
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <form id="post-form" action={action} className="space-y-6">
        {post && <input type="hidden" name="id" value={post.id} />}
        {post?.publishedAt && <input type="hidden" name="publishedAt" value={post.publishedAt} />}
        <div className="space-y-2">
          <Label htmlFor="b-title" className="block">Title</Label>
          <Input id="b-title" name="title" required maxLength={160} defaultValue={post?.title} placeholder="e.g. What we learned in our first month" className="h-14 text-[20px] font-semibold" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-excerpt" className="block">Short summary <span className="font-normal text-muted-foreground">(shown on the blog page)</span></Label>
          <Textarea id="b-excerpt" name="excerpt" maxLength={400} defaultValue={post?.excerpt} className="min-h-20" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-body" className="block">Story</Label>
          <p className="text-[13px] text-muted-foreground">
            Leave a blank line between paragraphs. Start a line with <code>## </code> for a heading, <code>- </code> for a list item, or <code>&gt; </code> for a highlighted quote.
          </p>
          <Textarea id="b-body" name="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={40000} className="min-h-[420px] font-[inherit] leading-relaxed" />
          <p className="text-[13px] text-muted-foreground">{words} words · about {Math.max(1, Math.round(words / 220))} min read</p>
        </div>
        <FormMessage state={state} />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" name="intent" value="publish" disabled={pending}>{published ? "Update published post" : "Publish"}</Button>
          <Button type="submit" name="intent" value="draft" variant="outline" disabled={pending}>{published ? "Save changes" : "Save draft"}</Button>
          {published && <Button type="submit" name="intent" value="unpublish" variant="ghost" disabled={pending}>Unpublish</Button>}
        </div>
      </form>

      <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
        <div className="space-y-4 rounded-[var(--radius)] border border-border p-6">
          <p className="text-[14px] font-semibold">Status: <span className={published ? "text-success" : "text-muted-foreground"}>{published ? "Published" : "Draft"}</span></p>
          <div className="space-y-2">
            <Label htmlFor="b-slug" className="block">Web address</Label>
            <div className="flex items-center gap-1 text-[14px] text-muted-foreground">/blog/<Input id="b-slug" name="slug" form="post-form" defaultValue={post?.slug} placeholder="made from the title" className="h-10 text-[15px]" /></div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="b-author" className="block">Author</Label>
            <Input id="b-author" name="authorName" form="post-form" defaultValue={post?.authorName ?? "The Givehall team"} className="h-10 text-[15px]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="b-scene" className="block">Cover picture</Label>
            <Select id="b-scene" name="coverScene" form="post-form" defaultValue={post?.coverScene ?? "community"}>
              {scenes.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </div>
          {post && (
            <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" className="inline-block text-[14px] font-semibold text-primary hover:underline">
              {published ? "View on the blog ↗" : "Preview the draft ↗"}
            </a>
          )}
        </div>
        {post && (
          <form action={deletePost} onSubmit={(e) => { if (!confirm("Delete this post for good? This can't be undone.")) e.preventDefault(); }}>
            <input type="hidden" name="id" value={post.id} />
            <button type="submit" className="text-[14px] font-semibold text-primary hover:underline">Delete this post</button>
          </form>
        )}
      </aside>
    </div>
  );
}
