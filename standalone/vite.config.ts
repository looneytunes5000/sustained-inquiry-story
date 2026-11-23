import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";

/*
 * Standalone site build.
 *
 * Its own root (standalone/) so the published site has no training app and no
 * admin route. Three pages: the landing (index.html), the story
 * (story/index.html) and the SIFT simulator (../sift.html, a self-contained
 * page kept at the repo root and copied in as-is). The source it needs lives
 * in ../app/src, outside this root, so the dev server may read one level up.
 *
 * `base` must match the GitHub Pages project path: a project site is served
 * from /<repo>/, and a root-absolute asset path would 404 there. Override with
 * STORY_BASE when publishing under a different path.
 */
const base = process.env.STORY_BASE ?? "/sustained-inquiry-story/";
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const siftPath = here("../sift.html");

/** Serves ../sift.html in dev and emits it beside index.html in the build. */
function sift(): Plugin {
  return {
    name: "sift-page",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== `${base}sift.html`) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(readFileSync(siftPath));
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sift.html", source: readFileSync(siftPath) });
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), sift()],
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
      },
    },
  },
});
