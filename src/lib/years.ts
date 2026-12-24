// Honest experience from a "YYYY-MM" career start: whole years plus, or "almost N" from the 9th month on.
// Same rule as the resume generator, so the site and the PDF agree.
export function monthsSince(since: string, now = new Date()): number {
  const [y, m] = since.split("-").map(Number);
  return (now.getFullYear() - y) * 12 + now.getMonth() + 1 - m;
}
export function years(since: string, now = new Date()): string {
  const months = monthsSince(since, now), full = Math.floor(months / 12);
  if (months % 12 >= 9) return `almost ${full + 1} years`;
  return full < 1 ? "under a year" : `${full}+ year${full === 1 ? "" : "s"}`;
}
