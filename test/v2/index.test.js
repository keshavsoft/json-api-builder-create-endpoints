import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as v2 from "../../src/v2/index.js";

const clientRoot = path.dirname(fileURLToPath(import.meta.url));
const outputRoot = path.join(clientRoot, "output");

test("V2 exports the stage API", () => {
    for (const name of ["createEndpoints", "createFileSyncEndpoint"]) {
        assert.equal(typeof v2[name], "function", `${name} must be exported from v2`);
    }
});

test("V2 createFileSyncEndpoint generates /fs/routes.js from AST JSON via astring", () => {
    fs.rmSync(outputRoot, { recursive: true, force: true });

    const result = v2.createFileSyncEndpoint({ clientRoot, outputRoot });
    assert.equal(result.created, true);

    const routesPath = path.join(outputRoot, "endpoints", "fs", "routes.js");
    assert.equal(fs.existsSync(routesPath), true, "endpoints/fs/routes.js must be created on disk");

    const code = fs.readFileSync(routesPath, "utf8");
    assert.match(code, /import\s*\{\s*Hono\s*\}\s*from\s*"hono"/);
    assert.match(code, /routes\.get\("\/file-sync"/);
    assert.match(code, /export default routes;/);

    // Verify data file was copied
    const dataPath = path.join(outputRoot, "data", "appointments.json");
    assert.equal(fs.existsSync(dataPath), true, "data/appointments.json must be copied");

    console.log("--> File-sync route established at:", routesPath);
});

test("V2 createEndpoints generates CRUD routes.js from AST JSON via astring", () => {
    const result = v2.createEndpoints({ clientRoot, outputRoot });
    assert.ok(result.generated.length > 0, "At least one route file should be generated");

    const crudPath = path.join(outputRoot, "api", "v1", "appointments", "routes.js");
    assert.equal(fs.existsSync(crudPath), true, "api/v1/appointments/routes.js must be created on disk");

    const code = fs.readFileSync(crudPath, "utf8");
    assert.match(code, /import\s*\{\s*Hono\s*\}\s*from\s*"hono"/);
    assert.match(code, /routes\.get\("\/"/);
    assert.match(code, /routes\.post\("\/"/);
    assert.match(code, /routes\.get\("\/:id"/);
    assert.match(code, /routes\.put\("\/:id"/);
    assert.match(code, /routes\.delete\("\/:id"/);
    assert.match(code, /export default routes;/);

    console.log("--> CRUD routes established at:", crudPath);
});
