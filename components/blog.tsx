import Link from "next/link";
import { PrintPicture, type Scene } from "@/components/print-picture";
import type { BlogPost } from "@/lib/types";
import { cn } from "@/lib/utils";

export const scenes: { value: Scene; label: string }[] = [
  { value: "community", label: "Community gathering" },
  { value: "home", label: "A home" },
  { value: "reading", label: "Reading room" },
  { value: "school", label: "School" },
  { value: "portrait", label: "Portrait" },
];
const asScene = (s: string): Scene => (scenes.some((x) => x.value === s) ? (s as Scene) : "community");

export const readingTime = (body: string) => Math.max(1, Math.round(body.trim().split(/\s+/).length / 220));
export const postDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : "Not published";

export function PostCover({ post, className }: { post: Pick<BlogPost, "coverScene" | "title">; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius)] bg-secondary", className)}>
      <PrintPicture scene={asScene(post.coverScene)} label={`Illustration for “${post.title}”`} />
    </div>
  );
}

/** A post in the list: picture, date, title, excerpt. */
export function PostCard({ post, large = false }: { post: BlogPost; large?: boolean }) {
  return (
    <article className={cn("group relative", large && "grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center")}>
      <PostCover post={post} className={large ? "aspect-[16/10]" : "aspect-[16/10]"} />
      <div className={large ? "" : "mt-5"}>
        <p className="text-[14px] text-muted-foreground">
          {postDate(post.publishedAt)} · {readingTime(post.body)} min read
        </p>
        <h2 className={cn("mt-2 leading-tight", large ? "text-[32px] sm:text-[40px]" : "text-[22px]")}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-primary focus-visible:outline-none">
            {post.title}
          </Link>
        </h2>
        <p className={cn("mt-3 leading-relaxed text-muted-foreground", large ? "text-[18px]" : "text-[16px]")}>{post.excerpt}</p>
        <span className="mt-4 inline-block text-[15px] font-semibold text-primary">Read the story →</span>
      </div>
    </article>
  );
}

/**
 * Renders a post's plain-text body. No HTML is ever passed through, so a post
 * can't break the page or run scripts.
 */
export function PostBody({ body }: { body: string }) {
  const blocks = body.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-6 text-[18px] leading-[1.8] text-foreground/90">
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i} className="pt-4 text-[26px] leading-tight text-foreground sm:text-[30px]">{b.slice(3)}</h2>;
        if (b.startsWith("> ")) {
          return (
            <blockquote key={i} className="border-l-4 border-primary py-1 pl-6 text-[22px] leading-snug font-semibold tracking-[-0.01em] text-foreground sm:text-[26px]">
              {b.split("\n").map((l) => l.replace(/^>\s?/, "")).join(" ")}
            </blockquote>
          );
        }
        const lines = b.split("\n");
        if (lines.every((l) => /^[-*] /.test(l))) {
          return (
            <ul key={i} className="space-y-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-3"><span className="mt-3 size-1.5 flex-none rounded-full bg-primary" aria-hidden="true" />{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{lines.join(" ")}</p>;
      })}
    </div>
  );
}
