import { Hono } from "hono";
import list from "./handlers/list.js";

export default function endPoints(dataStore) {
  const honoEndPoints = new Hono();

  honoEndPoints.get("/", list(dataStore, "receipts"));

  return honoEndPoints;
}
