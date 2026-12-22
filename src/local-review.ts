import { notFound } from "next/navigation";

export function localReviewEnabled() {
  return process.env.NODE_ENV === "development" && process.env.PILOT_REVIEW_ENABLED === "1";
}

export function requireLocalReview() {
  if (!localReviewEnabled()) notFound();
}
