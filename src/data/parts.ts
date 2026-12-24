// The parts of the SFA platform: one entry drives the 3D model's stop, the panel beside it, and the detail page.
// Every figure was checked against the project's own files. `slug` is also the name of the stop in scene/.
export type Part = {
  slug: "sfa-app" | "receipt-designer" | "forms-engine" | "reporting-pipeline" | "release-gate";
  pin: string; // short label on the model
  title: string;
  short: string; // the panel
  facts: [string, string][];
  problem: string;
  design: [string, string][];
  result: string;
};

export const parts: Part[] = [
  {
    slug: "sfa-app",
    pin: "SFA app",
    title: "Offline sync for 10,000 users",
    short: "Sales reps take orders where there's no signal, so every phone carries its own working database. I built the app end to end.",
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
    slug: "receipt-designer",
    pin: "Receipt designer",
    title: "Receipts the back office designs",
    short: "Receipt layouts used to be code. Now the back office designs them in the portal, and they reach every phone and printer without an app release.",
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
    slug: "forms-engine",
    pin: "Forms engine",
    title: "One engine behind 50+ forms",
    short: "Surveys, audits, requests: field work runs on forms. I built the engine that draws them from the database, approvals included.",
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
    slug: "reporting-pipeline",
    pin: "Reporting pipeline",
    title: "A pipeline that can't half-finish",
    short: "Heavy reports slowed the database that takes live orders. A .NET worker now copies what they need into PostgreSQL, and a crash never leaves half a table.",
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
    slug: "release-gate",
    pin: "Release gate",
    title: "Failing builds don't get through",
    short: "Every release passes a gate first. If a check fails, the build stops there, and any override is recorded.",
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
