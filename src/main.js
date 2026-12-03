import "./styles/main.css";
import { state } from "./state.js";
import { loadProgress } from "./lib/storage.js";
import { normalize } from "./lib/actions.js";
import { populateFilterOptions, bindControls } from "./ui/controls.js";
import { refreshAll } from "./ui/render.js";

// Module scripts run after the page is parsed, so no DOMContentLoaded wait is needed.
const saved = loadProgress();
if (saved) {
  state.completed = saved.completed;
  state.readingId = saved.readingId;
  state.upNextId = saved.upNextId;
  normalize(state);
}

populateFilterOptions();
refreshAll();
bindControls();
