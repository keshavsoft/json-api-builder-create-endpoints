import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import createEndpoints from "../../../src/v15/index.js";

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const inputRoot = path.join(testRoot, "input");
const outputRoot = path.join(testRoot, "output");

test("02-create-form-redirect: generates only the create endpoint", () => {
    fs.rmSync(outputRoot, { recursive: true, force: true });

    const result = createEndpoints({ inputRoot, outputRoot });

    assert.equal(result.generated.length, 1);
    assert.ok(fs.existsSync(path.join(outputRoot, "api", "v1", "end-points.js")));
    assert.ok(fs.existsSync(path.join(outputRoot, "api", "v1", "handlers", "create.js")));
    assert.ok(fs.existsSync(path.join(outputRoot, "data/bookings.json")));
});

    const handler = fs.readFileSync(path.join(outputRoot, "api", "v1", "handlers", "create.js"), "utf8");
    assert.match(handler, /parseBody/);
    assert.match(handler, /redirect/);
    assert.match(handler, /\/table\.html/);
});
