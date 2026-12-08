import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/blog";
import { Container, PageIntro, SampleNote } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";
import { listPosts } from "@/lib/store";

export const metadata: Metadata = {
  title: "Blog",
  description: "Stories from Givehall and the organizations we serve: how verification works, lessons from the field and news.",
};

export default async function BlogPage() {
  const posts = await listPosts();
  const [lead, ...rest] = posts;
  return (
    <>
      <PageIntro kicker="Blog" title="Stories from the field.">
        <p>News from Givehall, lessons from the organizations we serve, and practical guides for small teams doing big work.</p>
      </PageIntro>
      <Container className="py-16 sm:py-20">
        {lead ? (
          <>
            <PostCard post={lead} large />
            {rest.length > 0 && (
              <div className="mt-16 grid gap-x-10 gap-y-14 border-t border-border pt-14 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            )}
            {posts.some((p) => p.sample) && <SampleNote className="mt-12">Sample posts, shown in demo mode.</SampleNote>}
          </>
        ) : (
          <div className="rounded-[var(--radius)] border border-dashed border-border px-6 py-16 text-center">
            <h2 className="text-[26px]">Our first stories are on their way.</h2>
            <p className="mx-auto mt-3 max-w-md text-[16px] text-muted-foreground">
              We&apos;ll share news, guides and stories from member organizations here. In the meantime, meet the organizations we&apos;ve verified.
            </p>
            <Link href="/organizations" className={buttonVariants({ variant: "outline", className: "mt-6" })}>See the organizations</Link>
          </div>
        )}
      </Container>
    </>
  );
}
