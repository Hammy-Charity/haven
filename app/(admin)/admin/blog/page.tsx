import Link from "next/link";
import { Panel } from "@/components/app-shell";
import { postDate } from "@/components/blog";
import { buttonVariants } from "@/components/ui/button";
import { requirePermission } from "@/lib/auth";
import { listPosts } from "@/lib/store";

export const metadata = { title: "Blog" };

export default async function AdminBlogPage() {
  await requirePermission("writeBlog");
  const posts = await listPosts({ all: true });
  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-xl text-[15px] text-muted-foreground">Write stories, guides and news for the public blog. Drafts stay private until you publish them.</p>
        <Link href="/admin/blog/new" className={buttonVariants()}>Write a new post</Link>
      </div>
      <Panel title={`Posts (${posts.length})`}>
        {posts.length ? (
          <ul>
            {posts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border py-4">
                <div className="min-w-0">
                  <Link href={`/admin/blog/${p.id}`} className="text-[18px] font-semibold hover:text-primary">{p.title}</Link>
                  <p className="text-[13px] text-muted-foreground">/blog/{p.slug} · {p.authorName}</p>
                </div>
                <span className={`rounded-full px-3 py-0.5 text-[13px] font-semibold ${p.status === "published" ? "bg-secondary text-success" : "bg-highlight text-highlight-foreground"}`}>
                  {p.status === "published" ? `Published ${postDate(p.publishedAt)}` : "Draft"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No posts yet. Your first one could introduce Givehall, or tell the story of your pilot partner.</p>
        )}
      </Panel>
    </div>
  );
}
