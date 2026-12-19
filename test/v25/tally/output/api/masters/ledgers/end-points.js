import {Hono} from "hono";
import listHandler from "./handlers/list.js";
const dataFileUrl = new URL("../../../data/clinics.json", import.meta.url);
const routes = new Hono();
routes.get("/", listHandler(dataFileUrl));
export default function endPoints() {
  return routes;
}
