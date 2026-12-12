import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import createEndpoints from "../../../src/v15/index.js";

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const inputRoot = path.join(testRoot, "input");
const outputRoot = path.join(testRoot, "output");

test("04-create-custom-data-folder: generates only the create endpoint", () => {
    fs.rmSync(outputRoot, { recursive: true, force: true });

    const result = createEndpoints({ inputRoot, outputRoot });

    assert.equal(result.generated.length, 1);
    assert.ok(fs.existsSync(path.join(outputRoot, "api", "v1", "end-points.js")));
    assert.ok(fs.existsSync(path.join(outputRoot, "api", "v1", "handlers", "create.js")));
    assert.ok(fs.existsSync(path.join(outputRoot, "archive/patients/patients.json")));
});
});
