import { describe, expect, it } from "vitest";
import { getFeedbackEmbedUrl } from "../src/ui/feedback.js";

describe("getFeedbackEmbedUrl", () => {
  it("builds the Tally embed URL with the expected display options", () => {
    expect(getFeedbackEmbedUrl("kb6DX6")).toBe(
      "https://tally.so/embed/kb6DX6?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1",
    );
  });

  it("URL-encodes the supplied form ID", () => {
    expect(getFeedbackEmbedUrl("form id")).toContain("form%20id");
  });
});
