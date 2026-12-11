import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

const templatesDir = fileURLToPath(new URL("./templates", import.meta.url));
const skeletonPath = path.join(templatesDir, "crud-skeleton.json");
const importSnippetPath = path.join(templatesDir, "snippets", "route-import.json");
const mountSnippetPath = path.join(templatesDir, "snippets", "route-mount.json");
const dataUrlSnippetPath = path.join(templatesDir, "snippets", "data-url.json");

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

function writeHandlerFile({ handlersDir, idField, op }) {
    const handlerTemplate = path.join(templatesDir, "handlers", `${op}.json`);
    if (!fs.existsSync(handlerTemplate)) {
        throw new Error(`Unsupported endpoint operation: ${op}`);
    }

    const ast = readJson(handlerTemplate);
    replaceLiteral(ast, "__ID_FIELD__", idField);

    const handlerFile = path.join(handlersDir, `${op}.js`);
    fs.writeFileSync(handlerFile, generate(ast), "utf8");
    return handlerFile;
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

    const dataUrlNode = readJson(dataUrlSnippetPath);
    replaceLiteral(dataUrlNode, "__DATA_IMPORT__", toImportPath(endpointDir, dataFileTarget));

    const firstNonImport = ast.body.findIndex(n => n.type !== "ImportDeclaration");
    ast.body.splice(firstNonImport < 0 ? ast.body.length : firstNonImport, 0, ...imports, dataUrlNode);

    const exportIdx = ast.body.findIndex(n => n.type === "ExportDefaultDeclaration");
    ast.body.splice(exportIdx >= 0 ? exportIdx : ast.body.length, 0, ...mounts);

    return ast;
}

export function createEndpoints(options = {}) {
    const clientRoot = path.resolve(options.clientRoot ?? process.cwd());
    const inputRoot = path.resolve(options.inputRoot ?? path.join(clientRoot, "input"));
    const outputRoot = path.resolve(options.outputRoot ?? path.join(clientRoot, "output"));
    const api = readJson(path.resolve(clientRoot, options.apiPath ?? "input/api.json"));
    const generated = [];

    function visit(node, segments = []) {
        for (const [name, value] of Object.entries(node ?? {})) {
            if (!value || typeof value !== "object" || Array.isArray(value)) continue;
            if (Array.isArray(value.endpoints) && value.resource) {
                const resource = value.resource;
                const idField = value.idField ?? "id";
                const dataFile = value.dataFile ?? `data/${resource}.json`;
                const sourceData = path.resolve(inputRoot, dataFile);
                if (!fs.existsSync(sourceData)) throw new Error(`Data file for ${resource} not found: ${sourceData}`);

                const endpointDir = path.join(outputRoot, ...segments, name);
                const handlersDir = path.join(endpointDir, "handlers");
                const targetData = path.resolve(outputRoot, dataFile);

                fs.mkdirSync(handlersDir, { recursive: true });
                fs.mkdirSync(path.dirname(targetData), { recursive: true });
                fs.copyFileSync(sourceData, targetData);

                const writtenOps = new Set();
                for (const endpoint of value.endpoints) {
                    if (!writtenOps.has(endpoint.operation)) {
                        writtenOps.add(endpoint.operation);
                        writeHandlerFile({
                            handlersDir,
                            idField,
                            op: endpoint.operation,
                        });
                    }
                }

                const routeFile = path.join(endpointDir, "end-points.js");
                fs.writeFileSync(
                    routeFile,
                    generate(buildRoutesAst({
                        endpoints: value.endpoints,
                        endpointDir,
                        dataFileTarget: targetData,
                    })),
                    "utf8",
                );
                generated.push(routeFile);
                continue;
            }
            visit(value, [...segments, name]);
        }
    }

    visit(api.routes, [api.root ?? "api"]);
    return { generated, outputRoot };
}

export default createEndpoints;
