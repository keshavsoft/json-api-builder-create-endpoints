import { Hono } from "hono";
import dataStore from "../../../dataStore.js";

const routes = new Hono();
routes.post("/", async (c) => {
  const row = await c.req.json();
  const created = await dataStore.appendWithTimeStamp("receipts", row);
  return c.json(created, 201);
});

export default routes;
