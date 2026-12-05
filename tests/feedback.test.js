import { describe, expect, it } from "vitest";
import { getFeedbackEmbedUrl, getFeedbackPublicUrl } from "../src/ui/feedback.js";

describe("Tally feedback URLs", () => {
  it("builds the embed URL with the expected display options", () => {
    expect(getFeedbackEmbedUrl("kb6DX6")).toBe(
      "https://tally.so/embed/kb6DX6?alignLeft=1&hideTitle=1&transparentBackground=1",
    );
  });

  it("builds the public form URL from the same configurable form ID", () => {
    expect(getFeedbackPublicUrl("kb6DX6")).toBe("https://tally.so/r/kb6DX6");
  });

  it("URL-encodes the supplied form ID", () => {
    expect(getFeedbackEmbedUrl("form id")).toContain("form%20id");
  });
});
