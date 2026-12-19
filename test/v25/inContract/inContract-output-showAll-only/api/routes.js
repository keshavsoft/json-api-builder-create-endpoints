import { Hono } from "hono";
import receiptsRoutes from "./receipts/routes.js";

export default function routes(dataStore) {
  const honoRoutes = new Hono();

  honoRoutes.route("/receipts", receiptsRoutes(dataStore));

  return honoRoutes;
}
