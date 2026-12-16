import browserslistToEsbuild from "browserslist-to-esbuild";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => {
  const split = mode === "split";

  return {
    build: {
      target: browserslistToEsbuild(),
      minify: "terser",
      outDir: split ? "dist/split" : "dist",
      lib: {
        entry: "src/mushroom.ts",
        formats: ["es"],
        fileName: () => "mushroom.js",
      },
      rollupOptions: {
        output: split
          ? {
              chunkFileNames: "chunks/[name]-[hash].js",
              codeSplitting: {
                groups: [{ name: "shared", minShareCount: 2 }],
              },
            }
          : { codeSplitting: false },
        onwarn(warning, warn) {
          if (
            warning.code === "CIRCULAR_DEPENDENCY" &&
            warning.ids?.some((id) => id.includes("node_modules/culori"))
          ) {
            return;
          }
          warn(warning);
        },
      },
    },
    preview: {
      port: 4000,
      host: "0.0.0.0",
      cors: true,
    },
  };
});
