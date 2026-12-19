import {readFile} from "node:fs/promises";
export default function list(dataFileUrl) {
  return async c => {
    const rows = JSON.parse(await readFile(dataFileUrl, "utf8"));
    return c.json(rows);
  };
}
