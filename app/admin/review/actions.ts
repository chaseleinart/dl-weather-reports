"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { approveDraft } from "@/archive";
import { requireLocalReview } from "@/local-review";
import { reportInput } from "@/validation";

export async function publishDraft(form: FormData) {
  requireLocalReview();
  const id = z.uuid().parse(form.get("id"));
  const rawTemperature = String(form.get("temperatureF") ?? "").trim();
  const parsed = reportInput.safeParse({
    reportDate: form.get("reportDate"),
    conditions: form.get("conditions"),
    temperatureF: rawTemperature === "" ? null : Number(rawTemperature),
    temperatureKind: form.get("temperatureKind") || null,
    summary: form.get("summary"),
    evidence: form.get("evidence"),
    evidenceUrl: String(form.get("evidenceUrl") ?? "").trim() || null,
  });
  if (!parsed.success) redirect(`/admin/review/${id}?invalid=1`);

  const published = await approveDraft(id, parsed.data);
  if (!published) redirect("/admin/review");
  redirect(`/reports/${published.reportDate}`);
}
