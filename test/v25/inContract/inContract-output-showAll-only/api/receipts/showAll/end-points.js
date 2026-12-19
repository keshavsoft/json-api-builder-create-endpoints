import { Hono } from "hono";

export default function endPoints(dataStore) {
  const honoEndPoints = new Hono();

  honoEndPoints.get("/", async (c) => {
    const rows = await dataStore.readAll("receipts");
    return c.json(rows);
  });

  return honoEndPoints;
}
