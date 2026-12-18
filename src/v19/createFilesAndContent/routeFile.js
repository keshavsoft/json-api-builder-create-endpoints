import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

const templatesDir = fileURLToPath(new URL("../templates", import.meta.url));
const skeletonPath = path.join(templatesDir, "crud-skeleton.json");
const importSnippetPath = path.join(templatesDir, "snippets", "route-import.json");
const mountSnippetPath = path.join(templatesDir, "snippets", "route-mount.json");
const dataFileUrlSnippetPath = path.join(templatesDir, "snippets", "data-url.json");

function readJson(filePath) {
    if (!fs.existsSync(filePath)) throw new Error(`Required JSON file not found: ${filePath}`);
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function replaceLiteral(node, targetValue, replacementValue) {
    if (!node || typeof node !== "object") return;
    for (const [key, val] of Object.entries(node)) {
        if (val && typeof val === "object") {
            replaceLiteral(val, targetValue, replacementValue);
        } else if (key === "value" && val === targetValue) {
            node.value = replacementValue;
            node.raw = JSON.stringify(replacementValue);
        }
    }
}

function toImportPath(fromDir, targetFile) {
    const rel = path.relative(fromDir, targetFile).split(path.sep).join("/");
    return rel.startsWith(".") ? rel : `./${rel}`;
}

function buildRoutesAst({ endpoints, endpointDir, dataFileTarget }) {
    const ast = readJson(skeletonPath);
    const seenOps = new Set();
    const imports = [];
    const mounts = [];

    for (const endpoint of endpoints) {
        const method = endpoint.method.toLowerCase();
        const route = endpoint.path ?? "/";
        const op = endpoint.operation;
        const localName = `${op}Handler`;

        if (!seenOps.has(op)) {
            seenOps.add(op);
            const importNode = readJson(importSnippetPath);
            importNode.specifiers[0].local.name = localName;
            importNode.source.value = `./handlers/${op}.js`;
            importNode.source.raw = JSON.stringify(`./handlers/${op}.js`);
            imports.push(importNode);
        }

        const mountNode = readJson(mountSnippetPath);
        mountNode.expression.callee.property.name = method;
        mountNode.expression.arguments[0].value = route;
        mountNode.expression.arguments[0].raw = JSON.stringify(route);
        mountNode.expression.arguments[1].callee.name = localName;
        mounts.push(mountNode);
    }

    const dataFileUrlNode = readJson(dataFileUrlSnippetPath);
    replaceLiteral(dataFileUrlNode, "__DATA_IMPORT__", toImportPath(endpointDir, dataFileTarget));

    const firstNonImport = ast.body.findIndex(n => n.type !== "ImportDeclaration");
    ast.body.splice(firstNonImport < 0 ? ast.body.length : firstNonImport, 0, ...imports, dataFileUrlNode);

    const exportIdx = ast.body.findIndex(n => n.type === "ExportDefaultDeclaration");
    ast.body.splice(exportIdx >= 0 ? exportIdx : ast.body.length, 0, ...mounts);

    if (exportIdx >= 0) {
        ast.body[exportIdx + mounts.length].declaration = {
            type: "FunctionDeclaration",
            id: { type: "Identifier", name: "endPoints" },
            params: [],
            body: {
                type: "BlockStatement",
                body: [{
                    type: "ReturnStatement",
                    argument: { type: "Identifier", name: "routes" },
                }],
            },
            generator: false,
            async: false,
            expression: false,
        };
    }

    return ast;
}

function startFunc({ endpoints, endpointDir, dataFileTarget }) {
    const routeFile = path.join(endpointDir, "end-points.js");

    fs.writeFileSync(
        routeFile,
        generate(buildRoutesAst({
            endpoints,
            endpointDir,
            dataFileTarget,
        })),
        "utf8",
    );

    return routeFile;
};

export default startFunc;