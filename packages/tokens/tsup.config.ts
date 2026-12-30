import { defineConfig } from "tsup"

export default defineConfig({ entry: { brand: "src/brand/index.ts" }, format: ["esm", "cjs"], dts: true, treeshake: true })
