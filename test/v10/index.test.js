import test from "node:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import createEndpoints from "../../src/index.js";

import createFolders from "json-api-builder-create-folders";
import createFiles from "json-api-builder-create-files";
import insertContent from "json-api-builder-insert-content";
import hookRoutes from "json-api-builder-alter-content";
import buildApp from "json-api-builder-create-app";

const clientRoot = path.dirname(fileURLToPath(import.meta.url));
const outputRoot = path.join(clientRoot, "output");
const inputRoot = path.join(clientRoot, "input");

const sourceRoot = path.join(inputRoot, "source-of-truth");
const treePath = path.join(sourceRoot, "tree.json");
const templatePath = path.join(sourceRoot, "templates");

const tree = JSON.parse(fs.readFileSync(treePath, "utf8"));

test("v9 builds application with dataUrl style", () => {
    createFolders({ tree, outputRoot });
    createFiles({ tree, outputRoot });
    insertContent({ tree, outputRoot, templatePath });
    hookRoutes({ tree, outputRoot, sourceRoot });
    buildApp({ clientRoot, outputRoot });

    const result = createEndpoints({
        clientRoot, outputRoot,
        inputRoot, style: "dataUrl"
    });

    console.log("--> v9 Complete application generated at:", result);
});
