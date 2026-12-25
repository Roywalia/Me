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
  { when: "Jan 2026 to now", role: "Software Engineer", at: "WIN Information Technology", text: "Two products: the SFA platform and the field service system." },
  { when: "Mar 2024 to Jan 2026", role: "Full Stack Developer", at: "Costmasters", text: "Built the sales automation system alone and owned the company's frontend." },
  { when: "2025", role: "B.Tech, Computer Science", at: "Chandigarh University", text: "" },
];

export const tools: [string, string][] = [
  ["Backend", "C#, .NET 8, ASP.NET Core, Web API, EF Core, Dapper, REST, gRPC, OAuth2/JWT, background workers, Hangfire"],
  ["Data", "SQL Server, stored procedures, query tuning, PostgreSQL, SQLite, ETL, AWS DMS"],
  ["System design", "Offline sync, incremental ETL, reporting stores, retry queues"],
  ["Frontend and mobile", "Angular 19, TypeScript, RxJS, PrimeNG, React Native (Expo)"],
  ["Testing and delivery", "xUnit, Jest, k6, release gates, Docker, GitHub Actions, Azure, AWS"],
];
