import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        arzyabi: path.resolve(__dirname, "arzyabi/index.html"),
        ejare: path.resolve(__dirname, "ejare/index.html"),
        developers: path.resolve(__dirname, "developers/index.html"),
        projects: path.resolve(__dirname, "projects/index.html"),
      },
    },
  },
});
