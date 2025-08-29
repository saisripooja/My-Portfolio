// tailwind.config.ts
import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { bg: "var(--bg)" },
      container: { center: true, padding: "1rem" },
      borderRadius: { xl: "0.9rem", "2xl": "1.25rem" }
    }
  },
  plugins: [typography]
};
export default config;
