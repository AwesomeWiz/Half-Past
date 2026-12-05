import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { routes } from "./src/data/site";
import { story } from "./src/data/story";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    plugins: [
      react(),
      {
        name: "route-metadata",
        transformIndexHtml: {
          order: "pre",
          handler(html, ctx) {
            const find = ctx.filename
              .replaceAll("\\", "/")
              .includes("/find-us/");
            const meta = find ? routes.find : routes.home;
            const document = html
              .replace(
                "__STORY_PARAGRAPHS__",
                story.map((paragraph) => `<p>${paragraph}</p>`).join(""),
              )
              .replaceAll("__TITLE__", meta.title.replaceAll("&", "&amp;"))
              .replaceAll("__DESCRIPTION__", meta.description)
              .replaceAll(
                "__SHARE__",
                (env.VITE_SITE_ORIGIN || "").replace(/\/$/, "") + meta.image,
              )
              .replaceAll(
                "__ROBOTS__",
                env.VITE_ALLOW_INDEXING === "true"
                  ? "index,follow"
                  : "noindex,nofollow",
              );
            return {
              html: document,
              tags: [
                {
                  tag: "style",
                  injectTo: "head-prepend",
                  children:
                    "html{background:#f3efe6}html[data-intro] #root:empty::before{content:'';position:fixed;inset:0;background:#30382b;pointer-events:none;animation:clear-intro 0s 2.1s forwards}@keyframes clear-intro{to{visibility:hidden}}",
                },
                {
                  tag: "script",
                  injectTo: "head-prepend",
                  children:
                    "try{if(location.pathname==='/'&&!location.hash&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('half-past:intro'))document.documentElement.dataset.intro=''}catch{}",
                },
              ],
            };
          },
        },
      },
    ],
    build: {
      rollupOptions: {
        input: { home: "index.html", find: "find-us/index.html" },
      },
    },
  };
});
