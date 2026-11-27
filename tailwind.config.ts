import type { Config } from "tailwindcss";

/**
 * Light and Dark themes. Every color class in the app (text-white, text-slate-400, bg-white/5, border-rose-400/30 ...) is mapped to a CSS variable
 * defined in app/theme.css, which holds a separately tuned palette for each theme. Components therefore adapt to Light, Dark and System without edits.
 *  - white / black: the strongest text color and the overlay tint (dark ink in Light, soft off-white in Dark: never pure white).
 *  - slate: neutral text, surfaces and borders.
 *  - cyan: the old accent name, now the brand blue.
 *  - emerald / rose / amber / violet / indigo / orange: semantic colors (correct, wrong, warning, ...), using a darker shade in Light for readable text.
 */
const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const scale = (name: string) => Object.fromEntries(STOPS.map((s) => [s, `rgb(var(--${name}-${s}) / <alpha-value>)`]));

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        white: "rgb(var(--c-white) / <alpha-value>)",
        black: "rgb(var(--c-black) / <alpha-value>)",
        slate: scale("slate"),
        cyan: scale("cyan"),
        emerald: scale("emerald"),
        rose: scale("rose"),
        amber: scale("amber"),
        violet: scale("violet"),
        indigo: scale("indigo"),
        orange: scale("orange"),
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
