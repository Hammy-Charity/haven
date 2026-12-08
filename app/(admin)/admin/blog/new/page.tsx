import Link from "next/link";
import { BlogEditor } from "@/components/blog-editor";
import { requirePermission } from "@/lib/auth";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("writeBlog");
  return (
    <div className="space-y-6">
      <Link href="/admin/blog" className="text-[14px] font-semibold text-primary hover:underline">← All posts</Link>
      <h2 className="text-[28px]">New post</h2>
      <BlogEditor />
    </div>
  );
}
