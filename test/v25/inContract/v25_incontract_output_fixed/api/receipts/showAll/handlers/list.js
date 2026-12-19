export default function list(dataStore, resourceName) {
  return async function listHandler(c) {
    const rows = await dataStore.readAll(resourceName);
    return c.json(rows);
  };
}
