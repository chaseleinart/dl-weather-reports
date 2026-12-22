import Link from "next/link";
import { publishedDates } from "@/archive";
import { displayDate } from "@/format";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const dates = await publishedDates();
  return (
    <>
      <header className="page-heading">
        <h1>David Lynch’s weather reports</h1>
        <p>Browse the original reports alongside historical Los Angeles weather.</p>
      </header>
      <section aria-labelledby="reports-heading">
        <h2 id="reports-heading">Published reports</h2>
        {dates.length === 0 ? <p>No reports have been published yet.</p> : (
          <ul className="archive-list">
            {dates.map(({ date }) => (
              <li key={date}><Link href={`/reports/${date}`}><time dateTime={date}>{displayDate(date)}</time></Link></li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
