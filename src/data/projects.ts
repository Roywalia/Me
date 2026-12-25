// Every project: the cards on the home page and one page each at /work/<slug>/.
// Only true things here. In field service, "I" is used just for the parts I did; the rest describes the system.
import { parts, sfa } from "./parts";
export type Section = { id: string; title: string; win: string; facts?: [string, string][]; problem?: string; how: string; points: [string, string][]; result?: string };
export type Project = { slug: "sfa-platform" | "field-service" | "sales-automation" | "go-database"; title: string; where: string; text: string; role: string; stack: string[]; sections: Section[] };

export const projects: Project[] = [
  { slug: "sfa-platform", ...sfa, sections: parts.map((p) => ({ id: p.slug, title: p.title, win: p.win, facts: p.facts, problem: p.problem, how: "How I designed it", points: p.design, result: p.result })) },
  {
    slug: "field-service",
    title: "Field service system",
    where: "WinIT, for a Fortune-500 manufacturer",
    text: "Looks after the manufacturer's equipment in the field. Technicians work from an app that runs offline, and the offices plan, approve and bill from a web portal.",
    role: "I manage the app and contribute to the portal. I also migrated the database to PostgreSQL and converted the API to match. That version isn't live yet.",
    stack: ["C#", ".NET", "Angular 19", "React Native", "SQL Server", "PostgreSQL", "SQLite", "AWS DMS"],
    sections: [
      {
        id: "postgresql", title: "The move to PostgreSQL", win: "Migrated 446 tables, and the API that depends on them",
        facts: [["Tables", "446"], ["From", "SQL Server"], ["To", "PostgreSQL"], ["Status", "not live yet"]],
        problem: "The system runs on a large SQL Server database, and some of its tables hold millions of rows. Moving it means the schema, the data and the code all have to change together.",
        how: "What I did",
        points: [["The schema.", "Converted the table definitions with the AWS Schema Conversion Tool."], ["The data.", "Loaded the tables into PostgreSQL with AWS Database Migration Service."], ["The code.", "Converted the .NET API to work with PostgreSQL instead of SQL Server."]],
        result: "The PostgreSQL version isn't live yet. The live system still runs on SQL Server, and I help maintain it.",
      },
      {
        id: "app", title: "The mobile app", win: "I manage the app technicians carry",
        how: "How it works",
        points: [["Works offline.", "The server prepares a SQLite database for each user, based on their role and routes."], ["Syncs in the background.", "The app keeps checking for changes, and finished work goes up when there's a connection."], ["One writer at a time.", "Database work waits in a queue, so a background sync can't collide with a form being saved."], ["Made for the job.", "Biometric login, photos, push notifications, and agreements ready to save as PDFs."]],
      },
      {
        id: "forms", title: "Forms from the database", win: "The idea both of my WinIT platforms are built on",
        problem: "Every kind of job needs its own form, with its own rules and approvals. Coding each one by hand would never keep up.",
        how: "How it works",
        points: [["Forms are data.", "Fields, tabs, sections and rules are stored in the database, and the screens are drawn from them."], ["Fields react.", "They show or hide depending on other answers, formulas fill in values, and sections repeat."], ["Saved together.", "One form can write to several tables in a single transaction, so it saves completely or not at all."], ["Approved by role.", "Each form follows an approval matrix."]],
      },
      {
        id: "portal", title: "The web portal", win: "I contribute to the side the offices use",
        how: "What it covers",
        points: [["Service work.", "Service calls, preventive maintenance, escalations and approvals."], ["Stock and billing.", "Equipment, spare parts, purchase orders, stock transfers and billing."], ["Reports.", "Response, resolution and maintenance reports, with Excel and PDF exports."], ["Paperwork.", "A .NET background service turns closed jobs into PDFs and emails them to the customer."]],
      },
    ],
  },
  {
    slug: "sales-automation",
    title: "Sales automation system",
    where: "Costmasters, Mar 2024 to Jan 2026",
    text: "Takes a sale from the first lead to a signed invoice. Used inside the company and by its clients.",
    role: "I designed and built it alone, backend to frontend. I also owned the frontend across the company's products.",
    stack: ["C#", "ASP.NET Core", "EF Core", "Hangfire", "Angular", "SQL Server", "Azure"],
    sections: [
      {
        id: "sales", title: "From lead to invoice", win: "One system for the whole sale",
        how: "What I built",
        points: [["Leads.", "Tracked from the first contact."], ["Quotations and tax invoices.", "Made in the system. Invoice PDFs are created and emailed automatically."], ["Approvals.", "A workflow with access by role, so the right person signs off."], ["Ledgers.", "Exported and imported in bulk."], ["Sign-in.", "OAuth, with one active session per user."]],
      },
      {
        id: "signing", title: "Signing with a hardware token", win: "Digital signatures, from inside a web app",
        problem: "Invoices had to be signed with a certificate that lives on a hardware token. A web page can't talk to one.",
        how: "How I solved it",
        points: [["A bridge service.", "I wrote a service that sits between the web app and the token, and reaches it through PKCS#11."], ["A real PDF signature.", "It signs the invoice with iText7 and Bouncy Castle."]],
        result: "Invoices are signed in the same system that makes them.",
      },
      {
        id: "speed", title: "Making it quick", win: "The slowest steps got several times faster",
        problem: "Loading data, exporting and importing, and making PDFs all kept people waiting.",
        how: "What I changed",
        points: [["Async processing.", "Slow work no longer blocks everything behind it."], ["Less memory.", "Large sets of data are handled without loading more than needed."], ["Background jobs.", "Hangfire runs work that nobody should have to wait for."]],
      },
    ],
  },
  {
    slug: "go-database",
    title: "A database, written in Go",
    where: "My own project, on weekends and in my free time",
    text: "I use databases every day, so I'm writing one to learn how they work inside. It's a work in progress, about 4,400 lines so far.",
    role: "All of it: the log, recovery, sharding, queries and the command line.",
    stack: ["Go", "gRPC", "Protocol Buffers", "REST", "Cobra"],
    sections: [
      {
        id: "log", title: "The write-ahead log", win: "Write it down before you do it",
        problem: "If a database dies in the middle of a write, it has to know afterwards what was saved and what wasn't.",
        how: "How I designed it",
        points: [["Log first.", "A change goes into the log before it touches the table."], ["Group the writes.", "Writes that arrive within 10 milliseconds share one flush to disk, and each caller waits until its own is safe."], ["Check every record.", "Each one carries a checksum, so a damaged record is caught when it's read."], ["Split the log.", "It rolls over to a new file at 1 MB, and can be read from any point."]],
      },
      {
        id: "recovery", title: "Crash recovery", win: "Start again from the log",
        how: "How I designed it",
        points: [["Replay it.", "On startup, the engine reads the log and redoes every insert, update and delete in order."], ["Skip what's broken.", "A record it can't understand is reported and passed over, so one bad entry doesn't stop the rest."]],
        result: "I'm moving recovery from one log per table to one log for the whole database. Checkpoints come next, so it won't have to start from the beginning.",
      },
      {
        id: "sharding", title: "Sharding across nodes", win: "Every row has one home",
        problem: "One machine runs out of room. With several, each row needs a home that every node agrees on.",
        how: "How I designed it",
        points: [["Hash the ID.", "The row's ID decides its shard, and the shard decides its node."], ["Ask any node.", "If a new row belongs somewhere else, the node forwards it over gRPC."], ["Ignore repeats.", "Every request has an ID, so a node that has already seen it won't write it twice."], ["Two ways in.", "Nodes talk gRPC, and everyone else can use REST."]],
      },
      {
        id: "queries", title: "Queries and tools", win: "Enough to actually use it",
        how: "What it does",
        points: [["Queries.", "Filter, sort, pick columns, limit, and work out sums, averages, counts, minimums and maximums."], ["A primary key index.", "Finds duplicates before they get in."], ["A command line.", "Create, insert, query, update, delete, and export to CSV or JSON."]],
        result: "Next up: replication, so losing a node doesn't mean losing its data, and queries that reach across nodes.",
      },
    ],
  },
];
