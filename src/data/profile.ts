export const profile = {
  name: "Pratishth Walia",
  since: "2024-03", // first job
  city: "Hyderabad, India",
  email: "walia.pratishth@gmail.com",
  phone: { text: "+91 98882 88320", href: "tel:+919888288320" },
  linkedin: "https://www.linkedin.com/in/pratishth-walia-562614216",
  github: "https://github.com/Roywalia",
  resume: "Pratishth_Walia_Resume.pdf",
};

export const jobs = [
  { when: "Jan 2026 to now", role: "Software Engineer", at: "WIN Information Technology", text: "The SFA platform (app, portal, receipt designer, reporting pipeline, release gate) and field service software for a Fortune-500 manufacturer." },
  { when: "Mar 2024 to Jan 2026", role: "Full Stack Developer", at: "Costmasters", text: "Built the sales automation system alone and owned the company's frontend." },
  { when: "2025", role: "B.Tech, Computer Science", at: "Chandigarh University", text: "" },
];

export const tools: [string, string][] = [
  ["Backend", "C#, .NET 8, ASP.NET Core, EF Core, Dapper, REST, gRPC, OAuth2/JWT, Hangfire"],
  ["Frontend and mobile", "Angular 19, TypeScript, RxJS, PrimeNG, React Native (Expo)"],
  ["Data", "SQL Server, PostgreSQL, SQLite, ETL, AWS DMS"],
  ["Delivery", "xUnit, Jest, k6, release gates, Docker, GitHub Actions, Azure, AWS"],
];

export const alsoBuilt = [
  { title: "Field service for a Fortune-500 manufacturer", text: "A web portal and an offline-first app for service calls, equipment, billing and approvals. Its 446-table database moved from SQL Server to PostgreSQL with AWS DMS." },
  { title: "Sales automation system at Costmasters", text: "Built alone, backend to frontend: leads, quotations, tax invoices, approvals and PDF signing with hardware tokens. Data loads went from 6–7 seconds to 1–2." },
  { title: "A distributed database in Go", text: "I'm building it to know how databases work inside: a write-ahead log, sharding, and replication over gRPC." },
  { title: "Nook, my study app", text: "I wrote the specs and reviewed every design; Claude Code wrote the code, 18,000 lines in 10 weeks. Changes went in only when their tests passed." },
];
