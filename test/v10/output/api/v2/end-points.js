import {Hono} from "hono";
import listHandler from "./handlers/list.js";
import createHandler from "./handlers/create.js";
const dataUrl = new URL("../../data/bookings.json", import.meta.url);
const routes = new Hono();
routes.get("/", listHandler(dataUrl));
routes.post("/", createHandler(dataUrl));
export default routes;
