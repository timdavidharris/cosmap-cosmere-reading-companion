import { describe, expect, it } from "vitest";
import { isAtlasPreviewEnabled } from "../src/lib/designPreview.js";

describe("isAtlasPreviewEnabled", () => {
  it("enables the Atlas preview only for the exact opt-in value", () => {
    expect(isAtlasPreviewEnabled("?design-preview=atlas")).toBe(true);
    expect(isAtlasPreviewEnabled("?other=value&design-preview=atlas")).toBe(true);
  });

  it("leaves the standard experience enabled for absent or different values", () => {
    expect(isAtlasPreviewEnabled("")).toBe(false);
    expect(isAtlasPreviewEnabled("?design-preview=Atlas")).toBe(false);
    expect(isAtlasPreviewEnabled("?design-preview=true")).toBe(false);
    expect(isAtlasPreviewEnabled("?design-preview=other")).toBe(false);
  });
});
