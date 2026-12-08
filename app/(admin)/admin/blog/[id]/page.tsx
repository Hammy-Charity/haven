import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogEditor } from "@/components/blog-editor";
import { requirePermission } from "@/lib/auth";
import { getPostById } from "@/lib/store";

export const metadata = { title: "Edit post" };

export default async function EditPostPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("writeBlog");
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  const post = await getPostById(id);
  if (!post) notFound();
  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="text-[14px] font-semibold text-primary hover:underline">← All posts</Link>
      <h2 className="text-[28px]">Edit post</h2>
      <BlogEditor post={post} saved={sp.saved === "1"} />
    </div>
  );
}
