// The light and dark switch. Everyone starts with light colors.
// The choice is saved only in the visitor's own browser, and only after they use the switch.
// This file loads before the page is drawn, so a dark page never flashes light first.
const root = document.documentElement;
const saved = () => { try { return localStorage.getItem("theme"); } catch { return null; } };
const apply = (theme) => {
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0f2119" : "#fcf8ed";
};
apply(saved() === "dark" ? "dark" : "light");

addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector(".theme");
  const show = () => button.setAttribute("aria-pressed", root.dataset.theme === "dark");
  show();
  button.hidden = false;
  button.addEventListener("click", () => {
    apply(root.dataset.theme === "dark" ? "light" : "dark");
    try { localStorage.setItem("theme", root.dataset.theme); } catch { /* The switch still works for this page. */ }
    show();
  });
});
