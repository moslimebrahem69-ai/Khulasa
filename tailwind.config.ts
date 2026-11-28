import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#1B1F3B", coral: "#E8412F", mist: "#F6F5F2", line: "#E3E0D8", muted: "#6B6F85", marker: "#FFD84D" },
    fontFamily: { read: ["var(--font-read)", "serif"] } } },
  plugins: [],
};
export default config;
