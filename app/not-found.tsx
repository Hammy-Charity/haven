import Link from "next/link";
import { Container } from "@/components/section";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <h1 className="text-4xl font-semibold">We couldn&apos;t find that page.</h1>
      <p className="mt-3 text-muted-foreground">It may have moved, or the link may be mistyped.</p>
      <Link href="/" className={buttonVariants({ className: "mt-8" })}>Back to home</Link>
    </Container>
  );
}
