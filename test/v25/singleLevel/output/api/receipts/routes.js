import { Hono } from "hono";
import createRoutes from "./create/end-points.js";
import showAllRoutes from "./showAll/end-points.js";

const routes = new Hono();
routes.route("/create", createRoutes);
routes.route("/show-all", showAllRoutes);

export default routes;
