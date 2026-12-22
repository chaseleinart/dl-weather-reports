import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishedReports, referenceForDates } from "@/archive";
import { displayDate, temperature } from "@/format";
import { reportDate } from "@/validation";
import { dailyComparison, fahrenheit } from "@/weather";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ date: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { date } = await params;
  return { title: reportDate.safeParse(date).success ? displayDate(date) : "Report" };
}

export default async function ReportPage({ params }: Props) {
  const { date } = await params;
  if (!reportDate.safeParse(date).success) notFound();
  const [entries, [reference]] = await Promise.all([publishedReports(date), referenceForDates([date])]);
  if (!entries.length) notFound();

  return (
    <>
      <header className="page-heading"><h1><time dateTime={date}>{displayDate(date)}</time></h1></header>
      {entries.map(({ report, source }) => {
        const comparison = reference && dailyComparison(report, reference);
        return (
          <article className="report" key={report.id}>
            <div className="weather-grid">
              <section className="panel">
                <h2>Lynch’s report</h2>
                {report.temperatureF !== null && (
                  <p className="reading">{temperature(report.temperatureF)} °F</p>
                )}
                <p>{report.conditions}</p>
              </section>
              <section className="panel">
                <h2>Historical Los Angeles weather</h2>
                {reference ? (
                  <>
                    <p className="reading">{temperature(fahrenheit(reference.minimumC))}–{temperature(fahrenheit(reference.maximumC))} °F</p>
                    <p>Daily low to high</p>
                    <p><a href="https://open-meteo.com/en/docs/historical-weather-api">Open-Meteo</a> · ERA5-Land reanalysis</p>
                  </>
                ) : <p>LA reference is unavailable for this date.</p>}
              </section>
            </div>
            {comparison ? (
              <p>{comparison.largeDifference && <strong>Large difference from LA reference. </strong>}
                Difference from the LA daily {comparison.metric}: {temperature(comparison.deltaF)} °F.</p>
            ) : reference && report.temperatureKind === "current" ? (
              <p>The LA range gives daily context. A recording hour is needed for an hourly comparison.</p>
            ) : reference ? <p>The report has no temperature comparable to the LA daily range.</p> : null}
            <section>
              <h2>About this report</h2>
              <p>{report.summary}</p>
              <p>{source.sourceUrl
                ? <a href={source.sourceUrl}>Watch the official YouTube report</a>
                : <>Recovered QuickTime clip · {source.title}</>}
              </p>
              {source.uploadDate && <p>Source upload date <time dateTime={source.uploadDate}>{source.uploadDate}</time></p>}
              <details>
                <summary>Source evidence</summary>
                <p>{report.evidence}</p>
                {report.evidenceUrl && <p><a href={report.evidenceUrl}>Read the corroborating account</a></p>}
              </details>
            </section>
          </article>
        );
      })}
    </>
  );
}
