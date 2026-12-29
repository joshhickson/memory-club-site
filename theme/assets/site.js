// The site works without this file. It adds three small conveniences.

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

// 3. Above a table that's wider than its space, say so. Screen readers already hear it from the table's label.
const widths = new ResizeObserver((changes) => {
  for (const { target } of changes) {
    const box = target.closest(".table-scroll");
    box.previousElementSibling.hidden = box.scrollWidth <= box.clientWidth;
  }
});
for (const box of document.querySelectorAll(".table-scroll")) {
  const hint = document.createElement("span");
  hint.className = "swipe";
  hint.textContent = "Swipe sideways to see the whole table.";
  hint.ariaHidden = "true";
  hint.hidden = true;
  box.before(hint);
  widths.observe(box);
  widths.observe(box.firstElementChild);
}
