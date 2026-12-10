import { afterEach, describe, expect, it, vi } from "vitest";

const fixture = vi.hoisted(() => ({
  state: { completed: [], moodFilter: "ALL", worldFilter: "ALL", sortBy: "readiness" },
  works: [{
    id: "synthetic-work",
    title: "Synthetic safe title",
    world: "Synthetic safe system",
    series: "SYNTHETIC_PROTECTED_FILTER_SENTINEL",
    moods: ["Mystery / Noir"],
    startingPathOrder: 1,
    chronoOrder: 2,
    publicationDate: "2000-01-01",
    hours: 10,
  }],
}));

vi.mock("../src/state.js", () => ({ state: fixture.state }));
vi.mock("../src/lib/catalog.js", () => ({
  BOOKS: fixture.works,
  getWorkMetadataValue: (work, field, completed = []) => {
    if (field === "title") return work.title;
    if (field === "world") return work.world;
    if (!completed.includes(work.id)) return undefined;
    return work[field];
  },
}));

import { populateFilterOptions } from "../src/ui/filterOptions.js";

function makeSelect(value = "ALL") {
  const group = { hidden: false };
  return {
    value,
    options: [],
    replaceChildren() { this.options = []; },
    appendChild(item) { this.options.push(item); },
    closest: () => group,
  };
}

let elements;

function installDocument() {
  elements = {
    "mood-select": makeSelect(),
    "world-select": makeSelect(),
    "sort-select": makeSelect("readiness"),
  };
  vi.stubGlobal("document", {
    getElementById: (id) => elements[id],
    createElement: () => ({ value: "", textContent: "" }),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  fixture.state.completed = [];
  fixture.state.moodFilter = "ALL";
  fixture.state.worldFilter = "ALL";
  fixture.state.sortBy = "readiness";
  for (const select of Object.values(elements ?? {})) select.options = [];
});

describe("issue 67 approved filter and sort controls", () => {
  it("does not offer controls backed only by denied metadata", () => {
    installDocument();
    populateFilterOptions();

    expect(elements["mood-select"].options.map(({ value }) => value)).toEqual(["ALL"]);
    expect(elements["mood-select"].closest().hidden).toBe(true);
    expect(elements["world-select"].options.map(({ value }) => value))
      .toEqual(["ALL", "Synthetic safe system"]);
    expect(elements["sort-select"].options.map(({ value }) => value)).toEqual(["readiness"]);

    const renderedOptions = JSON.stringify(elements);
    expect(renderedOptions).not.toContain("SYNTHETIC_PROTECTED_FILTER_SENTINEL");
    expect(renderedOptions).not.toContain("Chronological");
    expect(renderedOptions).not.toContain("Suggested Starting Path");
  });

  it("adds only explicitly visible filters and sorts, then revokes them when completion is removed", () => {
    installDocument();
    fixture.state.completed = ["synthetic-work"];
    populateFilterOptions();

    expect(elements["mood-select"].options.map(({ value }) => value))
      .toEqual(["ALL", "Mystery & Intrigue"]);
    expect(elements["sort-select"].options.map(({ value }) => value)).toEqual([
      "readiness",
      "recommended",
      "chronological",
      "publication-oldest",
      "publication-newest",
      "shortest",
      "longest",
    ]);

    elements["mood-select"].value = "Mystery & Intrigue";
    elements["sort-select"].value = "chronological";
    fixture.state.completed = [];
    populateFilterOptions();

    expect(elements["mood-select"].options.map(({ value }) => value)).toEqual(["ALL"]);
    expect(elements["sort-select"].options.map(({ value }) => value)).toEqual(["readiness"]);
    expect(fixture.state.moodFilter).toBe("ALL");
    expect(fixture.state.sortBy).toBe("readiness");
  });
});
