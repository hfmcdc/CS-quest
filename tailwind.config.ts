import type { Config } from "tailwindcss";

/**
 * Focus theme. The whole app is written with Tailwind's `slate` scale. Re-defining it here re-skins every screen at once
 * (deeper ink backgrounds, quieter borders, higher-contrast secondary text) without touching each component.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: {
          50: "#f2fbf9", 100: "#e3f3f1", 200: "#cfe5e2", 300: "#a9cbc7", 400: "#80a8a4",
          500: "#648b87", 600: "#3d5d5b", 700: "#24413f", 800: "#17302f", 900: "#10272a", 950: "#081615",
        },
        /* Focus theme: every existing "cyan" accent becomes teal. */
        cyan: {
          50: "#f0fdfa", 100: "#ccfbf1", 200: "#99f6e4", 300: "#5eead4", 400: "#2dd4bf",
          500: "#14b8a6", 600: "#0d9488", 700: "#0f766e", 800: "#115e59", 900: "#134e4a", 950: "#042f2e",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      transitionTimingFunction: { out: "cubic-bezier(.2,.7,.2,1)" },
    },
  },
  plugins: [],
};
export default config;
