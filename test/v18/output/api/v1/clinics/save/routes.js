import { Hono } from "hono";
import { createSaveHandler } from "./saveHandler.js";

const SAVE_MODES = [
  { path: "/json", parse: c => c.req.json() },
  { path: "/formdata", parse: c => c.req.parseBody() },
  { path: "/urlencoded", parse: c => c.req.parseBody() },
  {
    path: "/native",
    parse: c => c.req.parseBody(),
    respond: c => c.redirect("/save-native/?saved=1", 303),
  },
];

export default function saveRoutes(input) {
  const routes = new Hono();
  for (const { path, parse, respond } of SAVE_MODES) {
    routes.post(path, createSaveHandler(input, parse, respond));
  }
  return routes;
}
