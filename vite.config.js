import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { askAI } from "./api/_ai-core.js";

// Runs /api/ai locally during `npm run dev`, so you don't need the Vercel CLI.
// On Vercel, api/ai.js runs as a serverless function instead.
function localApi(env) {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api/ai", (req, res) => {
        let body = "";
        req.on("data", (chunk) => (body += chunk));
        req.on("end", async () => {
          res.setHeader("Content-Type", "application/json");
          try {
            const { prompt, json } = JSON.parse(body || "{}");
            const text = await askAI(prompt, env, { json: Boolean(json) });
            res.end(JSON.stringify({ text }));
          } catch (e) {
            res.statusCode = e.status || 500;
            res.end(JSON.stringify({ error: String(e.message || e) }));
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    plugins: [react(), localApi(env)],
    server: { host: true }, // lets phones on the same Wi-Fi open the dev site
  };
});
