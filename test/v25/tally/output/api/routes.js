import { Hono } from "hono";
import mastersRoutes from "./masters/routes.js";

const honoRoute = new Hono();

honoRoute.route("/masters", mastersRoutes);

export default honoRoute;
