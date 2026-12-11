import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import { resolve } from "path";

export default defineConfig({
    plugins: [preact()],
	publicDir: false,
    build: {
		outDir: "public",
        emptyOutDir: false,
		copyPublicDir: false,
        lib: {
            entry: resolve(import.meta.dirname, "src/components/BlogEmbed.jsx"),
            name: "KiwiBlogEmbed",
            fileName: "embed_loader",
            formats: ["iife"]
        },
        rollupOptions: {
            output: {
                entryFileNames: "embed_loader.js",
                assetFileNames: "embed_loader.[ext]"
            }
        }
    }
});