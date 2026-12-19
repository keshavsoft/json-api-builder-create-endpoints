import { Hono } from "hono";
import ledgersRoutes from "./ledgers/end-points.js";

const hono = new Hono();

hono.route("/ledgers", ledgersRoutes(input));

export default hono;