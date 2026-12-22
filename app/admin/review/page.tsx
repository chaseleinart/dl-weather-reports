import Link from "next/link";
import { reviewQueue } from "@/archive";
import { displayDate } from "@/format";
import { requireLocalReview } from "@/local-review";

export const dynamic = "force-dynamic";

export default async function ReviewQueuePage() {
  requireLocalReview();
  const queue = await reviewQueue();
  return (
    <>
      <header className="page-heading"><h1>Review queue</h1></header>
      {queue.length ? (
        <ul className="archive-list">
          {queue.map(({ report, source }) => (
            <li key={report.id}>
              <Link href={`/admin/review/${report.id}`}>{displayDate(report.reportDate)}</Link>
              <span>{source.kind === "youtube" ? "Official YouTube upload" : "Recovered QuickTime clip"}</span>
            </li>
          ))}
        </ul>
      ) : <p>There are no drafts waiting for review.</p>}
    </>
  );
}
