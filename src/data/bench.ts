// What's on the bench: how I think, each with something real behind it. `id` is also the model's name in scene/items.ts.
// Only true things here.
export type Item = { id: "signal" | "crash" | "gate" | "laptop" | "chip" | "database" | "printer"; label: string; title: string; proof: string; text: string; link?: { href: string; text: string } };

export const bench: Item[] = [
  { id: "signal", label: "Signal", title: "I plan for the signal to drop", proof: "Offline sync, at work", text: "Sales reps take orders where there's no network. So orders wait safely on the phone and go out when the signal is back. The first sync also went from 45 seconds to 8.", link: { href: "work/sfa-app/", text: "How it works" } },
  { id: "crash", label: "Crash", title: "I ask what happens if it dies halfway", proof: "Reporting pipeline, at work", text: "My pipeline copies 88 tables for reports. If it crashes in the middle of one, that table goes back to how it was, and the next run picks it up.", link: { href: "work/reporting-pipeline/", text: "How it works" } },
  { id: "gate", label: "Gate", title: "I don't ship on trust", proof: "Release gate, at work", text: "Every release has to pass a gate backed by 3,500+ test cases. A failing build stops there, and any override is on record.", link: { href: "work/release-gate/", text: "How it works" } },
  { id: "laptop", label: "AI", title: "I direct AI, and I check it", proof: "Nook, my own study app", text: "I wrote the specs and judged the results. Claude Code wrote the code: 18,000 lines in 10 weeks. Nothing went in until its tests passed." },
  { id: "chip", label: "Chip", title: "I want to know what's underneath", proof: "What I'm learning, on weekends", text: "I'm working down to the machine, starting with C and the shell. Operating systems and networks come next, then the systems that run AI. That's where I want to end up." },
  { id: "database", label: "Database", title: "I build things to understand them", proof: "My own project, in Go", text: "I use databases every day, so I'm writing one: a write-ahead log, recovery after a crash, sharding, and nodes that talk over gRPC." },
  { id: "printer", label: "Receipts", title: "I hand people the controls", proof: "Receipt designer, at work", text: "Changing a receipt used to need a developer and a release. Now the back office designs it, and it reaches every phone and printer without either.", link: { href: "work/receipt-designer/", text: "How it works" } },
];
