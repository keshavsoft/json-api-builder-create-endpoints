import test from "node:test";
import path from "node:path";
import createEndpoints from "../../src/index.js";

import createFolders from "json-api-builder-create-folders";
import createFiles from "json-api-builder-create-files";
import insertContent from "json-api-builder-insert-content";
import hookRoutes from "json-api-builder-alter-content";
import buildApp from "json-api-builder-create-app";
import builderInput from "json-api-builder-input";

const sourceRoot = builderInput?.treeConfigPath;
const tree = builderInput?.content.treeJson;
const templates = builderInput?.templates;
const outputRoot = path.resolve("test/v16/output");
const apiJson = builderInput?.content?.openapiJson;

test("v9 builds application with dataUrl style", () => {
    createFolders({ tree, outputRoot });
    createFiles({ tree, outputRoot });
    insertContent({ tree, outputRoot, templates });
    hookRoutes({ tree, outputRoot, sourceRoot });
    buildApp({ apiJson, outputRoot });

    const result = createEndpoints({
        outputRoot,
        api: apiJson
    });

    console.log("--> v9 Complete application generated at:", result);
});
