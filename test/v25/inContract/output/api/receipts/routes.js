import { Hono } from "hono";
// import createRoutes from "./create/end-points.js";
import showAllRoutes from "./showAll/end-points.js";
export default function routes(input = {}) {
  const hono = new Hono();
  // hono.route("/create", createRoutes(input));
  hono.route("/show-all", showAllRoutes(input));
  return hono;
}
