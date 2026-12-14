import { describe, expect, it } from "vitest";
import { renderJourneySeries } from "../src/ui/quickShelf.js";

describe("reading journey series metadata", () => {
  it("omits the series line when a work has no series", () => {
    expect(renderJourneySeries({ title: "An essay" })).toBe("");
    expect(renderJourneySeries({ series: "" })).toBe("");
    expect(renderJourneySeries({ series: undefined })).toBe("");
  });

  it("renders and escapes a present series label", () => {
    expect(renderJourneySeries({ series: "Mistborn Era 1" }))
      .toBe('<span class="pick-series">Mistborn Era 1</span>');
    expect(renderJourneySeries({ series: "<unsafe>" }))
      .toBe('<span class="pick-series">&lt;unsafe&gt;</span>');
  });
});
