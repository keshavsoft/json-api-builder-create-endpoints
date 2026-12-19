import {Hono} from "hono";
import createHandler from "./handlers/create.js";
const dataFileUrl = new URL("../../../data/clinics.json", import.meta.url);
const routes = new Hono();
routes.post("/", createHandler(dataFileUrl));
export default function endPoints() {
  return routes;
}
