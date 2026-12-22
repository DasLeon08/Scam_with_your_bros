import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";

/** The version players see on Toki; feedback mentions it. */
const version = JSON.parse(readFileSync(new URL("../toki.json", import.meta.url), "utf8")).version as string;

export default defineConfig(({ mode }) => {
  // settings come from the .env in the project root
  const env = loadEnv(mode, "..", "VITE_");
  return {
    envDir: "..",
    define: { __SERVER_URL__: JSON.stringify(env.VITE_SERVER_URL ?? ""), __VERSION__: JSON.stringify(version) },
    build: { outDir: "../dist", emptyOutDir: true, assetsInlineLimit: 0 },
    server: { strictPort: true },
  };
});
