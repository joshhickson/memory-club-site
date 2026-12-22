// The site works without this file. It adds two small conveniences.

// 1. On the home page, skip meetings that have passed since the site was last published.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles" }).format(new Date());
const none = document.querySelector("[data-none]");
if (none) {
  const meetings = [...none.parentElement.querySelectorAll("[data-date]")];
  const next = meetings.find((m) => m.dataset.date >= today) ?? none;
  for (const m of [...meetings, none]) m.hidden = m !== next;
}

// 2. Show a print button on the templates.
for (const b of document.querySelectorAll("[data-print]")) {
  b.hidden = false;
  b.addEventListener("click", () => window.print());
}
