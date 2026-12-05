import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import react from "@astrojs/react";
import tailwind from "@astrojs/tailwind";

// https://astro.build/config
export default defineConfig({
  integrations: [sitemap(), react(), tailwind()],
  site: process.env.SITE_URL || "https://hymn-delta.vercel.app",
});
