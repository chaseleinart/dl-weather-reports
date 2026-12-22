import { notFound } from "next/navigation";
import { z } from "zod";
import { getDraft, referenceForDates } from "@/archive";
import { temperature } from "@/format";
import { requireLocalReview } from "@/local-review";
import { fahrenheit } from "@/weather";
import { publishDraft } from "../actions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ invalid?: string }> };

export default async function ReviewDraftPage({ params, searchParams }: Props) {
  requireLocalReview();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const draft = await getDraft(id);
  if (!draft) notFound();

  const { report, source } = draft;
  const [{ invalid }, [reference]] = await Promise.all([searchParams, referenceForDates([report.reportDate])]);
  return (
    <>
      <header className="page-heading">
        <h1>Review report</h1>
        <p>{source.sourceUrl ? <a href={source.sourceUrl}>{source.title}</a> : source.title}</p>
        <p>{source.mediaHandling}</p>
        {reference && <p>LA daily range on this draft date: {temperature(fahrenheit(reference.minimumC))}–{temperature(fahrenheit(reference.maximumC))} °F.</p>}
      </header>
      {invalid && <p role="alert">Review the date, temperature and type, required text, and HTTPS evidence link.</p>}
      <form action={publishDraft} className="review-form">
        <input type="hidden" name="id" value={id} />
        <label>Report date<input type="date" name="reportDate" defaultValue={report.reportDate} required /></label>
        <label>Conditions<textarea name="conditions" defaultValue={report.conditions} required maxLength={1000} /></label>
        <label>Temperature in °F<input type="number" step="any" min={-150} max={160} name="temperatureF" defaultValue={report.temperatureF ?? ""} /></label>
        <label>Temperature type
          <select name="temperatureKind" defaultValue={report.temperatureKind ?? ""}>
            <option value="">No temperature</option>
            <option value="current">Current observation</option>
            <option value="high">Forecast high</option>
            <option value="low">Forecast low</option>
            <option value="unclear">Unclear</option>
          </select>
        </label>
        <label>Summary<textarea name="summary" defaultValue={report.summary} required maxLength={2000} /></label>
        <label>Source evidence<textarea name="evidence" defaultValue={report.evidence} required maxLength={2000} /></label>
        <label>Evidence link<input type="url" name="evidenceUrl" defaultValue={report.evidenceUrl ?? ""} /></label>
        <button type="submit">Approve and publish</button>
      </form>
    </>
  );
}
