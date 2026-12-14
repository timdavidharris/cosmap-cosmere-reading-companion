import { beforeEach, describe, expect, it } from "vitest";
import {
  compareBookLengths,
  formatAudiobookRuntime,
  getBookLengthDisplay,
  getBookLengthMeasurements,
  loadBookLengthPreference,
  normalizeBookLengthPreference,
  saveBookLengthPreference,
} from "../src/lib/bookMeasurements.js";

const book = (measurements) => ({ measurements });
const pages = { value: 384, edition: "Synthetic print edition", verificationStatus: "verified" };
const audio = { type: "standard_audiobook", hours: 12.5, recording: "Synthetic recording", verificationStatus: "verified" };

beforeEach(() => {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
  };
});

describe("book length preference", () => {
  it("defaults to both and normalizes unknown preferences", () => {
    expect(loadBookLengthPreference()).toBe("both");
    expect(normalizeBookLengthPreference("unknown")).toBe("both");
  });

  it("persists the selected preference independently", () => {
    expect(saveBookLengthPreference("pages")).toBe("pages");
    expect(loadBookLengthPreference()).toBe("pages");
  });

  it("returns pages, standard audio, or both according to the preference", () => {
    const work = book({ pages: [pages], audio: [audio] });
    expect(getBookLengthMeasurements(work, "pages")).toEqual({ pages, audio: null });
    expect(getBookLengthMeasurements(work, "audiobook")).toEqual({ pages: null, audio });
    expect(getBookLengthMeasurements(work, "both")).toEqual({ pages, audio });
  });

  it("falls back to pages when audiobook runtime is unavailable", () => {
    const work = book({ pages: [pages] });
    expect(getBookLengthMeasurements(work, "audiobook")).toEqual({ pages, audio: null });
    expect(getBookLengthDisplay(work, "audiobook").text).toBe("384 pages");
  });

  it("falls back to standard audiobook runtime when pages are unavailable", () => {
    const work = book({ audio: [audio] });
    expect(getBookLengthMeasurements(work, "pages")).toEqual({ pages: null, audio });
    expect(getBookLengthDisplay(work, "pages").text).toBe("12h 30m audiobook");
  });

  it("does not fall back to dramatized audio when pages mode has no print value", () => {
    const work = book({ audio: [{ type: "dramatized_adaptation", hours: 15, verificationStatus: "verified" }] });
    expect(getBookLengthDisplay(work, "pages")).toBeNull();
  });

  it("never treats a dramatized adaptation as a standard audiobook", () => {
    const work = book({ audio: [{ type: "dramatized_adaptation", hours: 15, verificationStatus: "verified" }] });
    expect(getBookLengthMeasurements(work, "audiobook")).toEqual({ pages: null, audio: null });
    expect(getBookLengthDisplay(work, "both")).toBeNull();
  });

  it("omits unverified measurements and handles missing data", () => {
    const work = book({
      pages: [{ value: 200, verificationStatus: "unverified" }],
      audio: [{ ...audio, verificationStatus: "disputed" }],
    });
    expect(getBookLengthDisplay(work, "both")).toBeNull();
    expect(getBookLengthDisplay(book({ pages: [pages] }), "both").text).toBe("384 pages");
  });

  it("displays anthology-contained measurements without an anthology-selection suffix", () => {
    const sectionPages = { ...pages, basis: "contained_section" };
    const sectionAudio = { ...audio, basis: "contained_section" };
    const work = book({ pages: [sectionPages], audio: [sectionAudio] });
    expect(getBookLengthMeasurements(work, "pages")).toEqual({ pages: sectionPages, audio: null });
    expect(getBookLengthMeasurements(work, "audiobook")).toEqual({ pages: null, audio: sectionAudio });
    expect(getBookLengthDisplay(work, "both").text).toBe("384 pages · 12h 30m audiobook");
    expect(getBookLengthDisplay(work, "both").text).not.toContain("anthology");
  });

  it("formats runtimes to the nearest minute", () => {
    expect(formatAudiobookRuntime(24 + 56 / 60)).toBe("24h 56m");
    expect(formatAudiobookRuntime(4.2 / 60, true)).toBe("~4m");
    expect(formatAudiobookRuntime(4.2 / 60)).toBe("4m");
    expect(formatAudiobookRuntime(46 / 60)).toBe("46m");
    expect(formatAudiobookRuntime(0)).toBe("");
  });

  it("ranks contained anthology sections as short-form works in either sort direction", () => {
    const essay = book({ pages: [{ value: 4, basis: "contained_section", verificationStatus: "verified" }] });
    const novel = book({ audio: [audio] });
    expect(compareBookLengths(essay, novel, "both", 1)).toBeLessThan(0);
    expect(compareBookLengths(essay, novel, "both", -1)).toBeGreaterThan(0);
  });

  it("sorts page-measured anthology sections before audio-measured sections without mixing units", () => {
    const essay = book({ pages: [{ value: 4, basis: "contained_section", verificationStatus: "verified" }] });
    const shortStory = book({
      pages: [{ value: 22, basis: "contained_section", verificationStatus: "verified" }],
      audio: [{ ...audio, hours: 0.8, basis: "contained_section" }],
    });
    const audioOnlySection = book({ audio: [{ ...audio, hours: 0.7, basis: "contained_section" }] });
    expect(compareBookLengths(essay, shortStory, "both", 1)).toBeLessThan(0);
    expect(compareBookLengths(shortStory, audioOnlySection, "both", 1)).toBeLessThan(0);
    expect(compareBookLengths(essay, audioOnlySection, "both", 1)).toBeLessThan(0);
  });

  it("sorts missing measurements last and does not compare pages to audio as if units matched", () => {
    const withAudio = book({ audio: [audio] });
    const withPages = book({ pages: [pages] });
    const missing = book({});
    expect(compareBookLengths(withAudio, withPages, "both")).toBeLessThan(0);
    expect(compareBookLengths(withPages, missing, "pages")).toBeLessThan(0);
    expect(compareBookLengths(withAudio, book({ audio: [{ ...audio, hours: 10 }] }), "audiobook", -1)).toBeLessThan(0);
  });
});
