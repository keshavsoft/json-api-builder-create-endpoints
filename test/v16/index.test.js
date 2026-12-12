import test from "node:test";
import path from "node:path";
import { fileURLToPath } from "node:url";
import createEndpoints from "../../src/index.js";

import createFolders from "json-api-builder-create-folders";
import createFiles from "json-api-builder-create-files";
import insertContent from "json-api-builder-insert-content";
import hookRoutes from "json-api-builder-alter-content";
import buildApp from "json-api-builder-create-app";

const clientRoot = path.dirname(fileURLToPath(import.meta.url));
const inputRoot = path.join(clientRoot, "input");

const sourceRoot = builderInput?.treeConfigPath;
const tree = builderInput?.content.treeJson;
const templates = builderInput?.templates;
const outputRoot = path.resolve("test/v6/output");

test("v9 builds application with dataUrl style", () => {
    createFolders({ tree, outputRoot });
    createFiles({ tree, outputRoot });
    insertContent({ tree, outputRoot, templates });
    hookRoutes({ tree, outputRoot, sourceRoot });
    buildApp({ apiJson: builderInput?.content?.openapiJson, outputRoot });

    const result = createEndpoints({
        clientRoot, outputRoot,
        inputRoot, style: "dataUrl"
    });

    console.log("--> v9 Complete application generated at:", result);
});
