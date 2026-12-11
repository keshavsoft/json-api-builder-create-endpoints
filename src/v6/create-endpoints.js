import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

const templatesDir = fileURLToPath(new URL("./templates", import.meta.url));
const skeletonPath = path.join(templatesDir, "crud-skeleton.json");
const libTemplatePath = path.join(templatesDir, "lib", "jsonStore.json");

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

function ensureLibFile(outputRoot) {
    const libDir = path.join(outputRoot, "lib");
    fs.mkdirSync(libDir, { recursive: true });
    const targetLib = path.join(libDir, "jsonStore.js");
    fs.writeFileSync(targetLib, generate(readJson(libTemplatePath)), "utf8");
    return targetLib;
}

function buildEndpointAst({ libImport, dataImport, idField, endpoints }) {
    const ast = readJson(skeletonPath);
    replaceLiteral(ast, "__LIB_IMPORT__", libImport);
    replaceLiteral(ast, "__DATA_IMPORT__", dataImport);
    replaceLiteral(ast, "__ID_FIELD__", idField);

    const operationSnippets = endpoints.map(endpoint => {
        const method = endpoint.method.toUpperCase();
        const route = endpoint.path ?? "/";
        const op = endpoint.operation;
        const snippetFile = path.join(templatesDir, "snippets", `${op}.json`);

        if (!fs.existsSync(snippetFile)) {
            throw new Error(`Unsupported endpoint definition: ${method} ${route} (${op})`);
        }

        const snippet = readJson(snippetFile);
        replaceLiteral(snippet, "__ROUTE__", route);
        return snippet;
    });

    const exportIdx = ast.body.findIndex(n => n.type === "ExportDefaultDeclaration");
    ast.body.splice(exportIdx >= 0 ? exportIdx : ast.body.length, 0, ...operationSnippets);
    return ast;
}

export function createEndpoints(options = {}) {
    const clientRoot = path.resolve(options.clientRoot ?? process.cwd());
    const inputRoot = path.resolve(options.inputRoot ?? path.join(clientRoot, "input"));
    const outputRoot = path.resolve(options.outputRoot ?? path.join(clientRoot, "output"));
    const api = readJson(path.resolve(clientRoot, options.apiPath ?? "input/api.json"));
    const libFile = ensureLibFile(outputRoot);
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
                fs.mkdirSync(endpointDir, { recursive: true });

                const ast = buildEndpointAst({
                    libImport: toImportPath(endpointDir, libFile),
                    dataImport: toImportPath(endpointDir, path.resolve(outputRoot, dataFile)),
                    idField,
                    endpoints: value.endpoints,
                });

                const routeFile = path.join(endpointDir, "end-points.js");
                fs.writeFileSync(routeFile, generate(ast), "utf8");

                const targetData = path.resolve(outputRoot, dataFile);
                fs.mkdirSync(path.dirname(targetData), { recursive: true });
                fs.copyFileSync(sourceData, targetData);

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
