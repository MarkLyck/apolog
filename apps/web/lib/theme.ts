import type { ThemeScriptProps } from "@wrksz/themes/script";

export const themeConfig = {
  defaultTheme: "light",
  disableTransitionOnChange: true,
  storage: "hybrid",
  storageKey: "apolog-theme",
} as const satisfies ThemeScriptProps;
