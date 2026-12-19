import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import dataStore from "./dataStore.js";
import apiRoutes from "./api/routes.js";

dataStore.configure({ dataRoot: new URL("./data", import.meta.url) });

const app = new Hono();
app.use("/*", serveStatic({
  root: "./public"
}));

app.route("/api", apiRoutes(dataStore));

// app.route("/api", apiRoutes);
export default app;

export function startServer(port = Number(process.env.PORT ?? 3000)) {
  return serve({
    fetch: app.fetch,
    port,
    hostname: "0.0.0.0"
  });
}

startServer();
