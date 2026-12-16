import browserslistToEsbuild from "browserslist-to-esbuild";
import { defineConfig, Plugin } from "vite";

const startupModules = new Set<string>();

const collectStartupModules = (): Plugin => ({
  name: "collect-startup-modules",
  buildEnd() {
    const visit = (id: string) => {
      if (startupModules.has(id)) {
        return;
      }
      startupModules.add(id);
      this.getModuleInfo(id)?.importedIds.forEach(visit);
    };
    for (const id of this.getModuleIds()) {
      if (this.getModuleInfo(id)?.isEntry) {
        visit(id);
      }
    }
  },
});

export default defineConfig(({ mode }) => {
  const split = mode === "split";

  return {
    plugins: split ? [collectStartupModules()] : [],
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
                groups: [
                  {
                    name: "mushroom",
                    test: (id) => startupModules.has(id),
                  },
                  {
                    name: "editor",
                    test: (id) => !startupModules.has(id),
                    minShareCount: 2,
                  },
                ],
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
