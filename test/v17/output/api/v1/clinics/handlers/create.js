import { readRows, resolveDataFile, writeRows } from "./dataStore.js";

export default function create(input) {
  const dataFilePath = resolveDataFile(input);
  return async c => {
    const row = await c.req.json();
    const rows = await readRows(dataFilePath);
    if (row["id"] == null) row["id"] = Date.now();
    rows.push(row);
    await writeRows(dataFilePath, rows);
    return c.json(row, 201);
  };
}
