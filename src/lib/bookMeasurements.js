const STORAGE_KEY = "cosmap-book-length-display";
const VALID_PREFERENCES = new Set(["pages", "audiobook", "both"]);

export function normalizeBookLengthPreference(value) {
  return VALID_PREFERENCES.has(value) ? value : "both";
}

export function loadBookLengthPreference() {
  try {
    return normalizeBookLengthPreference(localStorage.getItem(STORAGE_KEY));
  } catch {
    return "both";
  }
}

export function saveBookLengthPreference(value) {
  const preference = normalizeBookLengthPreference(value);
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // The selected mode remains active for this session when storage is unavailable.
  }
  return preference;
}

function isApprovedMeasurement(item) {
  return item?.verificationStatus === "verified" || item?.verificationStatus === "cross_validated";
}

export function getBookLengthMeasurements(book, preference = "both") {
  const mode = normalizeBookLengthPreference(preference);
  const measurements = book?.measurements ?? {};
  const availablePages = (Array.isArray(measurements.pages) ? measurements.pages : []).find(
    (item) => Number.isInteger(item?.value) && item.value > 0 && isApprovedMeasurement(item),
  ) ?? null;
  const availableAudio = (Array.isArray(measurements.audio) ? measurements.audio : []).find(
    (item) => item?.type === "standard_audiobook"
      && Number.isFinite(item.hours)
      && item.hours > 0
      && isApprovedMeasurement(item),
  ) ?? null;

  if (mode === "pages") {
    return availablePages
      ? { pages: availablePages, audio: null }
      : { pages: null, audio: availableAudio };
  }
  if (mode === "audiobook") {
    return availableAudio
      ? { pages: null, audio: availableAudio }
      : { pages: availablePages, audio: null };
  }
  return { pages: availablePages, audio: availableAudio };
}

export function formatAudiobookRuntime(hours) {
  if (!Number.isFinite(hours) || hours <= 0) return "";
  const totalMinutes = Math.round(hours * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return wholeHours > 0 ? `${wholeHours}h ${String(minutes).padStart(2, "0")}m` : `${minutes}m`;
}

export function getBookLengthDisplay(book, preference = "both") {
  const { pages, audio } = getBookLengthMeasurements(book, preference);
  const parts = [];
  const details = [];
  if (pages) {
    const section = pages.basis === "contained_section" ? " (anthology section)" : "";
    parts.push(`${pages.value.toLocaleString("en-US")} pages${section}`);
    details.push(pages.edition ?? "Print edition");
  }
  if (audio) {
    const section = audio.basis === "contained_section" ? " (anthology section)" : "";
    parts.push(`${formatAudiobookRuntime(audio.hours)} audiobook${section}`);
    details.push(audio.recording ?? "Standard audiobook");
  }
  return parts.length ? { text: parts.join(" · "), title: details.join("; ") } : null;
}

export function getBookLengthSortMetric(book, preference = "both") {
  const { pages, audio } = getBookLengthMeasurements(book, preference);
  if (preference === "pages") {
    return pages ? { type: "pages", value: pages.value } : audio ? { type: "audio", value: audio.hours } : null;
  }
  if (preference === "audiobook") {
    return audio ? { type: "audio", value: audio.hours } : pages ? { type: "pages", value: pages.value } : null;
  }
  if (audio) return { type: "audio", value: audio.hours };
  return pages ? { type: "pages", value: pages.value } : null;
}

function getContainedSectionSortMetric(book, preference) {
  const { pages, audio } = getBookLengthMeasurements(book, preference);
  if (pages?.basis === "contained_section") return { type: "pages", value: pages.value };
  if (audio?.basis === "contained_section") return { type: "audio", value: audio.hours };
  return null;
}

export function compareBookLengths(a, b, preference = "both", direction = 1) {
  const leftSection = getContainedSectionSortMetric(a, preference);
  const rightSection = getContainedSectionSortMetric(b, preference);

  // Contained anthology sections are short-form works. Put them before complete works
  // for shortest-first and after them for longest-first.
  if (Boolean(leftSection) !== Boolean(rightSection)) {
    return (leftSection ? -1 : 1) * direction;
  }

  // Within contained sections, use like units only. Print sections sort before audio-only
  // sections in shortest-first because page counts and runtimes are not comparable.
  if (leftSection && rightSection) {
    if (leftSection.type !== rightSection.type) {
      return (leftSection.type === "pages" ? -1 : 1) * direction;
    }
    return (leftSection.value - rightSection.value) * direction;
  }

  const left = getBookLengthSortMetric(a, preference);
  const right = getBookLengthSortMetric(b, preference);
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  if (left.type !== right.type) return left.type === "audio" ? -1 : 1;
  return (left.value - right.value) * direction;
}
