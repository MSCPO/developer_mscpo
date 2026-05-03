// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-05-15",
  experimental: {
    inlineSSRStyles: true,
    typedPages: true,
  },
  nitro: {
    preset: "cloudflare_pages",
    routeRules: {
      "/api/servers/**": {
        cors: true,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
          "Access-Control-Allow-Headers": "*",
        },
      },
    },
  },
  devtools: { enabled: true },
  modules: [
    "shadcn-nuxt",
    "@nuxtjs/color-mode",
    "@nuxtjs/supabase",
  ],
  css: ["~/assets/css/tailwind.css"],
  vite: {
    plugins: [tailwindcss()],
  },
  shadcn: {
    prefix: "",
    componentDir: "@/components/ui",
  },
  supabase: {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    redirectOptions: {
      login: "/auth/login",
      callback: "/auth/confirm",
      exclude: ["/auth/*", "/"],
    },
    cookiePrefix: "mscpo",
  },
  runtimeConfig: {
    public: {
      hcaptchaSiteKey: process.env.NUXT_PUBLIC_HCAPTCHA_SITE_KEY || "",
    },
  },
  colorMode: {
    classSuffix: "",
    preference: "system",
    fallback: "light",
    storageKey: "theme",
  },
  app: {
    head: {
      title: "MSCPO创作者平台",
      titleTemplate: "%s | MSCPO Creator",
      viewport:
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"',
      meta: [
        { charset: "utf-8" },
        {
          name: "keywords",
          content: "",
        },
        {
          property: "og:title",
          content: "",
        },
        { property: "og:type", content: "website" },
      ],
      link: [{ rel: "icon", href: "/logo.webp", sizes: "any" }],
    },
  },
});
