import "./styles/main.css";
import { state } from "./state.js";
import { loadProgress, syncProgressForUser } from "./lib/storage.js";
import { initializeAuth } from "./lib/auth.js";
import { normalize } from "./lib/actions.js";
import { populateFilterOptions, bindControls } from "./ui/controls.js";
import { refreshAll } from "./ui/render.js";

const saved = loadProgress();
if (saved) {
  state.completed = saved.completed;
  state.readingIds = saved.readingIds;
  state.upNextIds = saved.upNextIds;
  normalize(state);
}

populateFilterOptions();
refreshAll();
bindControls();

await initializeAuth((user) => syncProgressForUser(user, state, normalize, refreshAll));
