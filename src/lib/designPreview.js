/** Return true only for the explicit Cartographer's Atlas preview query value. */
export function isAtlasPreviewEnabled(search) {
  return new URLSearchParams(search).get("design-preview") === "atlas";
}
