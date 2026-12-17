import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  root: "lost-items-management-system",
  server: {
    port: 5173,
    open: "/login.html",
    fs: { allow: [resolve(".")] },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "lost-items-management-system/index.html"),
        login: resolve(__dirname, "lost-items-management-system/login.html"),
        register: resolve(__dirname, "lost-items-management-system/register.html"),
        dashboard: resolve(__dirname, "lost-items-management-system/dashboard.html"),
        search: resolve(__dirname, "lost-items-management-system/search.html"),
        reportLost: resolve(__dirname, "lost-items-management-system/report-lost.html"),
        reportFound: resolve(__dirname, "lost-items-management-system/report-found.html"),
        myReports: resolve(__dirname, "lost-items-management-system/my-reports.html"),
        itemDetails: resolve(__dirname, "lost-items-management-system/item-details.html"),
        profile: resolve(__dirname, "lost-items-management-system/profile.html"),
        admin: resolve(__dirname, "lost-items-management-system/admin.html"),
      },
    },
  },
});