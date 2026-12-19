import { Hono } from "hono";
import showAllEndPoints from "./showAll/end-points.js";

export default function routes(dataStore) {
  const honoRoutes = new Hono();

  honoRoutes.route("/show-all", showAllEndPoints(dataStore));

  return honoRoutes;
}
