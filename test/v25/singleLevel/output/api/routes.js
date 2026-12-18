import { Hono } from "hono";
import receiptsRoutes from "./receipts/routes.js";

const routes = new Hono();
routes.route("/receipts", receiptsRoutes);

export default routes;
