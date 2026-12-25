import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Separate library build for the embeddable widget app bundle (dist/widget-app.js, IIFE, React bundled).
// CSS is imported with ?inline and injected into the widget's Shadow DOM, so no stylesheet is emitted.
// Runs after the main build (emptyOutDir: false) — see "build" in package.json.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  publicDir: false,
  build: {
    outDir: "dist",
    emptyOutDir: false,
    sourcemap: false,
    target: "es2019",
    cssCodeSplit: false,
    lib: {
      entry: "widget/app.tsx",
      name: "BuildMateWidgetApp",
      formats: ["iife"],
      fileName: () => "widget-app.js",
    },
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
});
