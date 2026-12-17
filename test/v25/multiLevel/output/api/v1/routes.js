import {Hono} from "hono";
import receiptsRoutes from "./receipts/end-points.js";
const app = new Hono();
app.route("/receipts", receiptsRoutes(input));
export default app;
