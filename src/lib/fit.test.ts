import { test } from "node:test";
import assert from "node:assert/strict";
import { asText, checkFit, type Fit } from "./fit.ts";
import { years } from "./years.ts";
const now = new Date(2026, 11, 24), check = (t: string) => checkFit(t, "2024-03", now);
const all = (f: Fit) => f.asks.flatMap((a) => a.matches), names = (f: Fit, k: "proof" | "near") => all(f).filter((m) => m[k]).map((m) => m.label);

test("years round honestly", () => {
  assert.equal(years("2024-03", now), "almost 3 years");
  assert.equal(years("2024-03", new Date(2026, 5, 1)), "2+ years");
  assert.equal(years("2024-03", new Date(2027, 2, 1)), "3+ years");
});
test("a .NET post: proof, near matches and gaps stay apart", () => {
  const f = check("Senior .NET Developer\nWe need 5+ years of experience with C# and SQL Server.\nBuild Angular screens.\nKafka and Redis in production.");
  assert.deepEqual(names(f, "proof"), ["C# and .NET", "SQL Server", "Angular"]);
  assert.deepEqual(names(f, "near"), ["Kafka or message queues"]);
  assert.deepEqual(f.missing, ["Redis"]);
  assert.match(f.notes[0], /5\+ years.*almost 3 years/);
  assert.equal(f.asks.find((a) => a.matches[0].label === "Angular")!.quote, "Build Angular screens.");
});
test("nice-to-haves weigh less, from a heading or the line itself", () => {
  const must = check("C#, SQL Server, Redis, Terraform"), nice = check("Requirements:\nC#, SQL Server\nNice to have:\nRedis\nTerraform\nResponsibilities:\nBuild APIs");
  assert.equal(must.verdict, "Partial fit");
  assert.equal(nice.verdict, "Good fit");
  assert.deepEqual(all(nice).filter((m) => m.optional).map((m) => m.label), ["Redis", "Terraform"]);
  assert.ok(all(check("Docker is a plus"))[0].optional);
});
test("a skill named twice counts as required", () => assert.equal(all(check("Azure is a plus\nMust know Azure"))[0].optional, false));
test("two years short is never a strong fit", () => {
  assert.equal(check("C#, SQL Server, Angular, 3-5 years").verdict, "Strong fit");
  assert.equal(check("C#, SQL Server, Angular, 6+ years").verdict, "Good fit");
});
test("years come from the experience line, not the company's age", () => {
  assert.deepEqual(check("For 12 years we have built software.\n2+ years of experience in C#").notes, []);
});
test("other stacks aren't oversold", () => {
  assert.equal(check("Java Spring Boot engineer, Kubernetes, GCP, Kafka").verdict, "A stretch");
  assert.equal(check("PHP and Laravel developer with MySQL").verdict, "A stretch");
  assert.deepEqual(names(check("React developer"), "proof"), []);
  assert.deepEqual(names(check("React Native developer"), "proof"), ["React Native"]);
  assert.deepEqual(names(check("NoSQL and MySQL"), "proof"), []);
});
test("ordinary words don't match", () => assert.equal(check("Go to market lead, take the rest of the week, a swift reply, rusty spark plugs").verdict, ""));
test("the summary to forward says what's missing", () => assert.match(asText(check("C#, Kafka, Redis")), /Has done:\n- C# and .NET[\s\S]*Close:\n- Kafka[\s\S]*Worth a conversation: Redis/));
