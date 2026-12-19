import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import dataStore from "./dataStore.js";
import apiRoutes from "./api/routes.js";

dataStore.configure({ dataRoot: new URL("./data", import.meta.url) });

const honoApp = new Hono();

honoApp.use("/*", serveStatic({
  root: "./public"
}));

honoApp.route("/api", apiRoutes(dataStore));

export default honoApp;

export function startServer(port = Number(process.env.PORT ?? 3000)) {
  return serve({
    fetch: honoApp.fetch,
    port,
    hostname: "0.0.0.0"
  });
}

startServer();
