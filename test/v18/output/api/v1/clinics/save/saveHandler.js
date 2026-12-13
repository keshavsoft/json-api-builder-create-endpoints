import { appendRow, resolveDataFile } from "../handlers/dataStore.js";

/** Creates a Hono POST handler using the supplied parser and optional responder. */
export function createSaveHandler(input, parseRow, respond) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await parseRow(c);
    const created = await appendRow(dataFilePath, row);
    return respond ? respond(c, created) : c.json(created, 201);
  };
}
