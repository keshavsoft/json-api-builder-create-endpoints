import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

const templatesDir = fileURLToPath(new URL("./templates", import.meta.url));
const skeletonPath = path.join(templatesDir, "crud-skeleton.json");

function readJson(filePath) {
    if (!fs.existsSync(filePath)) throw new Error(`Required JSON file not found: ${filePath}`);
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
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
                const sourceData = path.resolve(inputRoot, dataFile.replace(/^data\//, "data/"));
                if (!fs.existsSync(sourceData)) throw new Error(`Data file for ${resource} not found: ${sourceData}`);
                const endpointDir = path.join(outputRoot, ...segments, name);
                fs.mkdirSync(endpointDir, { recursive: true });
                const relativeData = path.relative(endpointDir, path.resolve(outputRoot, dataFile)).split(path.sep).join("/");
                const dataImport = relativeData.startsWith(".") ? relativeData : `./${relativeData}`;

                // 1. Load base CRUD AST skeleton JSON
                const ast = deepClone(JSON.parse(fs.readFileSync(skeletonPath, "utf8")));
                replaceLiteral(ast, "__DATA_IMPORT__", dataImport);

                // 2. Collect operation snippet AST nodes
                const operationSnippets = [];
                for (const endpoint of value.endpoints) {
                    const method = endpoint.method.toUpperCase();
                    const route = endpoint.path ?? "/";
                    const op = endpoint.operation;
                    const snippetFile = path.join(templatesDir, "snippets", `${op}.json`);

                    if (!fs.existsSync(snippetFile)) {
                        throw new Error(`Unsupported endpoint definition: ${method} ${route} (${op})`);
                    }

                    const snippet = deepClone(JSON.parse(fs.readFileSync(snippetFile, "utf8")));
                    replaceLiteral(snippet, "__ROUTE__", route);
                    replaceLiteral(snippet, "__ID_FIELD__", idField);

                    operationSnippets.push(snippet);
                }

                const exportIdx = ast.body.findIndex(n => n.type === "ExportDefaultDeclaration");
                const spliceTarget = exportIdx >= 0 ? exportIdx : ast.body.length;
                ast.body.splice(spliceTarget, 0, ...operationSnippets);

                // 3. Serialize AST to JavaScript via astring
                const routeFile = path.join(endpointDir, "end-points.js");
                fs.writeFileSync(routeFile, generate(ast), "utf8");

                // 4. Copy raw data file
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
