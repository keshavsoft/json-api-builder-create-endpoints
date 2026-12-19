import { Hono } from "hono";
import receiptsRoutes from "./receipts/routes.js";

export default function routes(input = {}) {
  const hono = new Hono();
  hono.route("/receipts", receiptsRoutes(input));
  return hono;
};
