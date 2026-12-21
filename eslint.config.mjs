// ESLint over the code of Keel: the recommended rules of ESLint and of
// typescript-eslint. dist/ is what the build writes, not code; arch-reader/ is
// the copy of the arch-reader app, kept as Arch gives it (E2.10).
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["dist/", "arch-reader/"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ["**/*.mjs"],
    languageOptions: { globals: { console: "readonly", process: "readonly" } },
  },
);
