import { defineConfig } from "vite";
import { resolve } from "path";
import { cpSync, mkdirSync } from "fs";

const appRoot = resolve(__dirname, "lost-items-management-system");

const copyStaticAssets = () => ({
  name: "copy-static-assets",
  closeBundle() {
    const out = resolve(appRoot, "dist");
    mkdirSync(resolve(out, "js"), { recursive: true });
    for (const f of ["config.js", "i18n.js", "ui.js", "auth.js"]) {
      cpSync(resolve(appRoot, "js", f), resolve(out, "js", f));
    }
    cpSync(resolve(appRoot, "img"), resolve(out, "img"), { recursive: true });
  },
});

export default defineConfig({
  root: "lost-items-management-system",
  base: "./",
  plugins: [copyStaticAssets()],
  server: {
    port: 5173,
    open: "/login.html",
    fs: { allow: [resolve(".")] },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(appRoot, "index.html"),
        login: resolve(appRoot, "login.html"),
        register: resolve(appRoot, "register.html"),
        dashboard: resolve(appRoot, "dashboard.html"),
        search: resolve(appRoot, "search.html"),
        reportLost: resolve(appRoot, "report-lost.html"),
        reportFound: resolve(appRoot, "report-found.html"),
        myReports: resolve(appRoot, "my-reports.html"),
        itemDetails: resolve(appRoot, "item-details.html"),
        profile: resolve(appRoot, "profile.html"),
        admin: resolve(appRoot, "admin.html"),
      },
    },
  },
});
