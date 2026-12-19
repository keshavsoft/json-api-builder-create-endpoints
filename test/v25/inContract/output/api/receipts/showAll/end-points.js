import { Hono } from "hono";

export default function routes(dataStore) {
  const hono = new Hono();
  hono.get("/", async (c) => {
    const rows = await dataStore.readAll("clinics");
    return c.json(rows);
  });
  return hono;
};
