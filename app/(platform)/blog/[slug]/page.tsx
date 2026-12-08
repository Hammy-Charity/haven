import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostBody, PostCard, PostCover, postDate, readingTime } from "@/components/blog";
import { CtaBand } from "@/components/cta-band";
import { Container, SampleNote } from "@/components/section";
import { getSession } from "@/lib/auth";
import { getPost, listPosts } from "@/lib/store";

export async function generateMetadata(props: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPost(slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  // The team can preview drafts; everyone else only sees published posts.
  const me = await getSession();
  const post = await getPost(slug, { all: me?.kind === "admin" });
  if (!post) notFound();
  const more = (await listPosts()).filter((p) => p.slug !== post.slug).slice(0, 2);

  return (
    <>
      <article>
        {post.status === "draft" && (
          <p className="bg-highlight px-4 py-2 text-center text-[14px] font-semibold text-highlight-foreground">Draft preview: only the Givehall team can see this.</p>
        )}
        <Container className="max-w-3xl pt-10 sm:pt-14">
          <Link href="/blog" className="text-[14px] font-semibold text-primary hover:underline">← All stories</Link>
          <h1 className="mt-6 text-[38px] leading-[1.08] sm:text-[52px]">{post.title}</h1>
          {post.excerpt && <p className="mt-5 text-[20px] leading-relaxed text-muted-foreground">{post.excerpt}</p>}
          <p className="mt-6 text-[14px] text-muted-foreground">
            <span className="font-semibold text-foreground">{post.authorName}</span> · {postDate(post.publishedAt)} · {readingTime(post.body)} min read
          </p>
        </Container>
        <Container className="mt-10 max-w-5xl">
          <PostCover post={post} className="aspect-[21/9]" />
        </Container>
        <Container className="max-w-[44rem] py-12 sm:py-16">
          <PostBody body={post.body} />
          {post.sample && <SampleNote className="mt-10">Sample post, shown in demo mode.</SampleNote>}
        </Container>
      </article>

      {more.length > 0 && (
        <section className="border-t border-border bg-secondary">
          <Container className="py-16 sm:py-20">
            <h2 className="text-[30px]">More stories</h2>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">{more.map((p) => <PostCard key={p.id} post={p} />)}</div>
          </Container>
        </section>
      )}
      <CtaBand />
    </>
  );
}
