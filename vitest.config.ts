import { defineConfig } from "vitest/config";

export default defineConfig({
    test: { include: ["v15/domain/**/*.test.ts", "tests/**/*.test.js"] },
});
