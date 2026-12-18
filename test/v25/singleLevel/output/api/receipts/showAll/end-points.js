import { Hono } from "hono";
import dataStore from "../../../dataStore.js";

const routes = new Hono();
routes.get("/", async (c) => {
  const rows = await dataStore.readAll("receipts");
  return c.json(rows);
});

export default routes;
