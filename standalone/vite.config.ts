import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

/*
 * Standalone site build.
 *
 * Its own root (standalone/) so the published site has no training app and no
 * admin route. Four pages: the landing (index.html), the story
 * (story/index.html), the QFT page (qft/index.html) and the SIFT simulator
 * (sift/index.html, a wrapper around sift.html — a self-contained page kept in
 * ../app/public so both builds ship the same copy). The source it needs lives
 * in ../app/src, outside this root, so the dev server may read one level up.
 *
 * `base` must match the GitHub Pages project path: a project site is served
 * from /<repo>/, and a root-absolute asset path would 404 there. Override with
 * STORY_BASE when publishing under a different path.
 */
const base = process.env.STORY_BASE ?? "/sustained-inquiry-story/";
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  publicDir: "../app/public",
  server: {
    port: 5174,
    fs: { allow: [here("..")] },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: here("index.html"),
        story: here("story/index.html"),
        qft: here("qft/index.html"),
        sift: here("sift/index.html"),
      },
    },
  },
});
