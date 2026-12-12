import {Hono} from "hono";
import createHandler from "./handlers/create.js";
const dataFileUrl = new URL("../../data/bookings.json", import.meta.url);
const routes = new Hono();
routes.post("/", createHandler(dataFileUrl));
export default routes;
