import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { nodePolyfills } from "vite-plugin-node-polyfills";

// The generated Graft's runtime expects a few Node built-ins (Buffer, etc.) in the browser.
export default defineConfig({
  plugins: [react(), nodePolyfills()],
});
