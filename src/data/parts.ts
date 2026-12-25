// What I built inside one project, the SFA platform: the list on the home page and the sections of its own page.
// Every figure was checked against the project's own files. `slug` is the section's anchor.
export type Part = {
  slug: "sfa-app" | "receipt-designer" | "forms-engine" | "reporting-pipeline" | "release-gate";
  title: string;
  win: string; // what I accomplished
  short: string;
  facts: [string, string][];
  problem: string;
  design: [string, string][];
  result: string;
};
export const sfa = {
  title: "Sales force automation (SFA) platform",
  where: "WIN Information Technology, Jan 2026 to now",
  text: "Sales reps take orders and print receipts on their phones, and the back office runs it all from a web portal. Built for 10,000 users.",
  role: "I built the app end to end, and worked across the portal, the .NET API, the data and the releases.",
  stack: ["C#", ".NET 8", "ASP.NET Web API", "Angular 19", "React Native", "SQL Server", "PostgreSQL", "SQLite"],
};

export const parts: Part[] = [
  {
    slug: "sfa-app",
    title: "The offline app and its sync",
    win: "Cut the first sync from 45 seconds to 8",
    short: "Built the app end to end. Sales reps take orders with no signal, so every phone carries its own database and orders go out on their own later.",
    facts: [["First sync", "45s → 8s"], ["On each phone", "130+ tables"], ["Built for", "10,000 users"]],
    problem: "Phones stay offline for long stretches, and the connection can drop in the middle of a sync. An order must still reach the server. The first sync sent everything as JSON and took 45 seconds.",
    design: [
      ["Send less.", "The server limits data to the user, so a rep's phone holds about 50 of roughly 75,000 stores."],
      ["Send a database, not JSON.", "The .NET API builds each user a ready SQLite file, up to about 50 MB for a supervisor. Brotli makes the payload 70 to 90% smaller."],
      ["Pull only what changed.", "Later syncs check 9 groups of tables and pull the ones that changed. Each group keeps its own checkpoint, and a group that fails is pulled again, never skipped."],
      ["Never lose an order.", "Orders wait in a queue on the phone and retry after 5, 15 and 45 seconds. If the server rejects one, the rep sees why."],
    ],
    result: "First sync went from 45 seconds to 8. Later syncs move only what changed, so a phone that synced yesterday often downloads almost nothing.",
  },
  {
    slug: "reporting-pipeline",
    title: "Reporting pipeline",
    win: "Moved heavy reports off the live database",
    short: "A .NET worker copies 88 tables from SQL Server to PostgreSQL. It never blocks live orders, and a crash rolls back cleanly.",
    facts: [["Mirrors", "88 tables"], ["Reads", "only changes"], ["On a crash", "rolls back"]],
    problem: "Reports read a lot of rows, and orders need fast writes. On one SQL Server they competed. The copy couldn't slow the live system, and a crash couldn't leave reports half updated.",
    design: [
      ["Read only what changed.", "Each table keeps a watermark, the position of the last row loaded. Reads never block live writes."],
      ["Load in bulk.", "Rows stream into a staging table with PostgreSQL's binary COPY, then one upsert merges them."],
      ["All or nothing.", "Each table loads in one transaction, and its watermark moves in the same one. If the worker dies, the table rolls back and the next run picks it up."],
      ["One run at a time.", "An advisory lock keeps two runs from overlapping, which fixed real duplicate-key and deadlock errors."],
    ],
    result: "Heavy reports moved off the live database, and each report can be pointed at either one.",
  },
  {
    slug: "forms-engine",
    title: "Forms engine",
    win: "Put 50+ forms on one engine",
    short: "Surveys, audits and requests are drawn from the database, with rules and multi-step approvals. A new form is set up, not coded.",
    facts: [["Forms", "50+"], ["Defined in", "the database"], ["Approvals", "multi-step"]],
    problem: "Every new form meant new screens and a release, and the business needed forms faster than that.",
    design: [
      ["Forms are data.", "Fields, rules and layout live in the database."],
      ["Real logic.", "Fields appear on conditions, values are worked out from other answers, and sections repeat as often as needed."],
      ["Approvals built in.", "Each submission moves through a multi-step approval matrix, with overrides by role."],
    ],
    result: "More than 50 forms run on one engine, and a new one is set up, not coded.",
  },
  {
    slug: "receipt-designer",
    title: "Receipt designer and print engine",
    win: "Took developers out of receipt changes",
    short: "The back office designs receipts in the portal, and they reach every phone and printer without an app release.",
    facts: [["Layouts", "data, not code"], ["Prints as", "a bitmap"], ["Languages", "English, Farsi"]],
    problem: "Layouts lived in the app's code, so a new column or a moved field meant a developer and a release. The back office wanted to change receipts themselves.",
    design: [
      ["Design visually.", "In the portal, people place text, fields, boxes, item tables and tear-off copies, and set the print size."],
      ["Layouts are data.", "Each one is stored as JSON and synced to every phone."],
      ["One engine, two places.", "The same engine draws the preview in the portal and the receipt on the phone, so what they see is what prints."],
      ["Print a picture.", "The printers' own font can't join Farsi letters and cuts off long prices, so receipts print as an image."],
      ["Refuse, never misprint.", "If a receipt can't be drawn, nothing prints and the rep sees why. A wrong invoice is worse than none."],
    ],
    result: "Receipt changes moved from developers to the back office, in both languages.",
  },
  {
    slug: "release-gate",
    title: "Release gate",
    win: "Put 3,500+ test cases in front of every release",
    short: "If a check fails, the build stops there. Any override is recorded.",
    facts: [["Test cases", "3,500+"], ["Backend tests", "720+"], ["App tests", "6,000+"]],
    problem: "Releases went out often, sometimes 20+ app versions in a month. Without a gate, a broken build could reach users.",
    design: [
      ["Catalogue the cases.", "Each test case is listed and traced to the real tests that cover it."],
      ["Check before publishing.", "The build runs app tests, the catalogue check, and backend unit and end-to-end tests. If one fails, it won't publish unless someone overrides it, and that is recorded."],
      ["Name what you touched.", "Git hooks make every product commit name the test cases it covers."],
    ],
    result: "The build checks quality, not someone's memory, and every exception leaves a record.",
  },
];
