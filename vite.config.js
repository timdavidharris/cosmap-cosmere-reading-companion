import { defineConfig } from "vite";

export default defineConfig({
  // "./" makes the build work on any host path (Cloudflare/Netlify root,
  // or a GitHub Pages /repo-name/ subpath) without extra config.
  base: "./",
});
