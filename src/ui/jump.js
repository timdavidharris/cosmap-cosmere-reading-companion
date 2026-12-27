import { state } from "../state.js";
import { refreshAll } from "./render.js";

// Scroll to a book card/row; if it's hidden by current filters, reset them first.
export function jumpToBook(bookId) {
  let el = document.getElementById(`book-${bookId}`);
  if (!el) {
    state.activeTab = "all";
    state.browseCategoryFilter = "ALL";
    state.worldFilter = "ALL";
    state.searchQuery = "";
    document.getElementById("browse-category-select").value = "ALL";
    document.getElementById("world-select").value = "ALL";
    document.getElementById("search-input").value = "";
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const active = btn.dataset.tab === "all";
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    refreshAll();
    el = document.getElementById(`book-${bookId}`);
  }
  if (el) {
    // Extras live inside a collapsed <details> section; reveal every collapsed
    // disclosure ancestor before trying to scroll to the target.
    for (let ancestor = el.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor.tagName === "DETAILS") ancestor.open = true;
    }

    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("highlight-pulse");
    void el.offsetWidth; // restart the CSS animation
    el.classList.add("highlight-pulse");
  }
}
