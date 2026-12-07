import Link from "next/link";
import { Panel } from "@/components/app-shell";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Downloads" };

export default function DownloadsPage() {
  return (
    <div className="grid gap-12 md:grid-cols-2">
      <Panel title="Supporter list">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          Every gift with date, supporter, project, payment method and amount, as a spreadsheet (CSV) that opens in Excel,
          Google Sheets or Numbers. Anonymous gifts never include a name or email.
        </p>
        <a href="/dashboard/downloads/donors.csv" className={buttonVariants({ className: "mt-5" })} data-download>
          Download CSV
        </a>
      </Panel>
      <Panel title="Report for grant applications">
        <p className="text-[15px] leading-relaxed text-muted-foreground">
          A one-page summary of your work, money raised and reach, with your Verified status. Funders often ask for
          exactly this. Open it, then print or save it as a PDF.
        </p>
        <Link href="/dashboard/report" className={buttonVariants({ variant: "outline", className: "mt-5" })}>
          Open the report
        </Link>
      </Panel>
    </div>
  );
}
