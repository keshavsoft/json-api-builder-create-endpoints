import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import dataStore from "./dataStore.js";

dataStore.configure({ dataRoot: new URL("./data", import.meta.url) });

const honoApp = new Hono();

honoApp.use("/*", serveStatic({
  root: "./public"
}));

serve({
  fetch: honoApp.fetch,
  port: Number(process.env.PORT ?? 3000)
});