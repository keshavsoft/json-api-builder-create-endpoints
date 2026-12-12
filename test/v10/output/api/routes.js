import {Hono} from "hono";
import v2Routes from "./v2/end-points.js";
const app = new Hono();
app.route("/v2", v2Routes);
export default app;
