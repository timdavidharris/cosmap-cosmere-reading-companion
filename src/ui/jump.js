import { state } from "../state.js";
import { refreshAll } from "./render.js";

// Scroll to a book card/row; if it's hidden by current filters, reset them first.
export function jumpToBook(bookId) {
  let el = document.getElementById(`book-${bookId}`);
  if (!el) {
    state.activeTab = "all";
    state.moodFilter = "ALL";
    state.worldFilter = "ALL";
    state.searchQuery = "";
    document.getElementById("mood-select").value = "ALL";
    document.getElementById("world-select").value = "ALL";
    document.getElementById("search-input").value = "";
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === "all");
    });
    refreshAll();
    el = document.getElementById(`book-${bookId}`);
  }
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("highlight-pulse");
    void el.offsetWidth; // restart the CSS animation
    el.classList.add("highlight-pulse");
  }
}
