// https://nuxt.com/docs/api/configuration/nuxt-config

import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  modules: [
    "@pinia/nuxt",
    "@vueuse/nuxt",
    "@nuxtjs/i18n",
    "@nuxt/icon",
    "@vee-validate/nuxt",
    "@nuxtjs/supabase",
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  i18n: {
    // locale is shown in the browser URL: /en/..., /ar/...
    strategy: "prefix",
    defaultLocale: "en",
    locales: [
      {
        code: "en",
        language: "en-US",
        name: "English",
        dir: "ltr",
        file: "en.json",
      },
      {
        code: "ar",
        language: "ar-EG",
        name: "العربية",
        dir: "rtl",
        file: "ar.json",
      },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "i18n_redirected",
      redirectOn: "root",
    },
  },
  icon: {
    // icons are bundled locally from @iconify-json/lucide
    clientBundle: { scan: true },
  },
  veeValidate: {
    autoImports: true,
    // Forms use plain validation functions. zod is installed only for the server routes, so skip the
    // module's "you have zod but not @vee-validate/zod" check.
    typedSchemaPackage: "none",
  },
  supabase: {
    // enable (and configure `redirectOptions`) once login pages exist
    redirect: false,
    // types live in app/types/database.types.ts and are passed to the clients explicitly
    types: false,
  },
  pinia: {
    storesDirs: ["./stores/**", "./custom-folder/stores/**"],
  },
  // the Google sign-in return page runs in the browser only (the session is created there)
  routeRules: {
    "/en/auth/callback": { ssr: false },
    "/ar/auth/callback": { ssr: false },
  },
  css: ["~/assets/css/tailwind.css"],
  components: [
    {
      path: "~/components",
      pathPrefix: false,
    },
  ],
  app: {
    head: {
      title: "Tempo",
      htmlAttrs: { lang: "en" },
      script: [
        {
          // apply the saved theme before first paint so there is no light/dark flash
          tagPosition: "head",
          innerHTML: `(function(){try{var m=localStorage.getItem("tempo-theme")==="light"?"light":"dark";document.documentElement.setAttribute("data-theme",m)}catch(e){document.documentElement.setAttribute("data-theme","dark")}})()`,
        },
      ],
      link: [
        { rel: "icon", type: "image/svg+xml", href: "/svg/tempo-icon.svg" },
        { rel: "icon", href: "/favicon.ico", sizes: "any" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Readex+Pro:wght@400;500;600;700&display=swap",
        },
      ],
      meta: [
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { charset: "utf-8" },
      ],
    },
    pageTransition: { name: "page", mode: "out-in" },
  },
});
