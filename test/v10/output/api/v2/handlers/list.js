import {readFile} from "node:fs/promises";
export default function list(dataUrl) {
  return async c => {
    const rows = JSON.parse(await readFile(dataUrl, "utf8"));
    return c.json(rows);
  };
}
