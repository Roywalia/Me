// "Am I a fit?": reads a job post line by line and answers each ask with something I've done, or the closest thing I have.
// What I can't back up is listed as worth a conversation: never hidden, never claimed.
// Plain matching in the visitor's browser: no AI, no key, nothing sent.
import { SKILLS, type Skill } from "../data/skills.ts";
import { monthsSince, years } from "./years.ts";

export type Match = Skill & { optional: boolean };
export type Ask = { quote: string; matches: Match[] };
export type Fit = { verdict: string; summary: string; notes: string[]; asks: Ask[]; missing: string[] };

const OPTIONAL = /nice[ -]to[ -]have|good[ -]to[ -]have|\bbonus\b|\ba plus\b|preferred|desirable|optional/i;
const REQUIRED = /require|must|qualification|responsib|what you|you('ll| will)|skills|about/i;
const NEAR = 0.25, LIGHT = 0.4; // what a near match counts for, and what a nice-to-have weighs

/** Lines of the post, each marked optional when it, or the heading above it, says so. */
function lines(text: string) {
  let section = false;
  return text.split(/\n|[•;]|(?<=[.!?])\s+(?=[A-Z])/).map((l) => l.replace(/^[\s\-*·–]+/, "").trim()).filter(Boolean).map((line) => {
    const heading = line.length < 60 && (/:$/.test(line) || line.split(" ").length < 5);
    if (heading && OPTIONAL.test(line)) section = true; else if (heading && REQUIRED.test(line)) section = false;
    return { line, optional: section || OPTIONAL.test(line) };
  });
}

export function checkFit(text: string, since: string, now = new Date()): Fit {
  const asks: Ask[] = [], post = lines(text), seen = new Map<string, Match>();
  // required lines first, so a skill named twice counts as required
  for (const { line, optional } of [...post].sort((a, b) => +a.optional - +b.optional)) {
    const matches = SKILLS.filter((s) => !seen.has(s.label) && s.re.test(line)).map((s) => ({ ...s, optional }));
    matches.forEach((m) => seen.set(m.label, m));
    if (matches.length) asks.push({ quote: line, matches });
  }
  const all = [...seen.values()], have = all.filter((m) => m.proof), near = all.filter((m) => m.near), missing = all.filter((m) => !m.proof && !m.near);
  if (!all.length) return { verdict: "", summary: "", notes: [], asks: [], missing: [] };

  const weight = (m: Match) => (m.optional ? LIGHT : 1), total = (a: Match[]) => a.reduce((n, m) => n + weight(m), 0);
  const score = (total(have) + total(near) * NEAR) / total(all);
  // years asked: the low end of a range, from a line about experience if there is one
  const asked = post.flatMap(({ line }) => [...line.matchAll(/(\d{1,2})\s*\+?\s*(?:(?:-|–|to)\s*\d{1,2}\s*\+?\s*)?(?:years|yrs)/gi)].map((m) => ({ n: +m[1], exp: /experience/i.test(line) }))).filter((y) => y.n <= 15);
  const want = Math.max(0, ...(asked.some((y) => y.exp) ? asked.filter((y) => y.exp) : asked.slice(0, 1)).map((y) => y.n)), short = want * 12 - monthsSince(since, now);

  let verdict = score >= 0.8 ? "Strong fit" : score >= 0.6 ? "Good fit" : score >= 0.35 ? "Partial fit" : "A stretch";
  if (short >= 24 && verdict === "Strong fit") verdict = "Good fit"; // skills alone don't make up two years
  const notes: string[] = [];
  if (short > 0) notes.push(`You ask for ${want}+ years. I have ${years(since, now)}, spent building and owning whole systems.`);
  if (/hyderabad/i.test(text)) notes.push("I'm already in Hyderabad.");
  const summary = !have.length ? "My strengths are C#, .NET, Angular, SQL and React Native." + (near.length ? " Here's what carries over." : " I pick up new stacks by building with them.") : `I've done ${have.length} of the ${all.length} things I recognised${near.length ? `, and I'm close on ${near.length} more` : ""}.`;
  return { verdict, summary, notes, asks, missing: missing.map((m) => m.label) };
}

/** Plain text a recruiter can forward. */
export function asText(f: Fit): string {
  const row = (m: Match) => `- ${m.label}: ${m.proof ?? "closest is " + m.near}`;
  const all = f.asks.flatMap((a) => a.matches), have = all.filter((m) => m.proof), near = all.filter((m) => m.near);
  return [`Pratishth Walia: ${f.verdict}`, [f.summary, ...f.notes].join(" "), have.length && "Has done:\n" + have.map(row).join("\n"), near.length && "Close:\n" + near.map(row).join("\n"), f.missing.length && "Worth a conversation: " + f.missing.join(", ")].filter(Boolean).join("\n\n");
}
