import { z } from "zod";

export const reportDate = z.iso.date();
const url = z.url({ protocol: /^https$/ });

export const sourceInput = z.object({
  id: z.string().min(1),
  kind: z.enum(["youtube", "recovered"]),
  title: z.string().min(1),
  sourceUrl: url.optional(),
  checksum: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  uploadDate: reportDate.optional(),
  candidateDate: reportDate.optional(),
  disposition: z.enum(["candidate", "report", "interlude", "ambiguous", "excluded"]),
  mediaHandling: z.string().min(1),
  notes: z.string().min(1),
});

export const reportInput = z.object({
  reportDate,
  conditions: z.string().trim().min(1).max(1000),
  temperatureF: z.number().min(-150).max(160).nullable(),
  temperatureKind: z.enum(["current", "high", "low", "unclear"]).nullable(),
  summary: z.string().trim().min(1).max(2000),
  evidence: z.string().trim().min(1).max(2000),
  evidenceUrl: url.nullable(),
}).refine(
  ({ temperatureF, temperatureKind }) => (temperatureF === null) === (temperatureKind === null),
  { message: "Enter both a temperature and its type, or leave both blank." },
);

export type ReportInput = z.infer<typeof reportInput>;

export const pilotInput = z.object({
  sources: z.array(sourceInput),
  drafts: z.array(z.object({
    sourceId: z.string(),
    importKey: z.string(),
    report: reportInput,
  })),
});
