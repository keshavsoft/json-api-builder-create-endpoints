import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

const templatePath = fileURLToPath(new URL("../templates/file-sync-routes.json", import.meta.url));

function readApiConfig(clientRoot, apiPath) {
    const filePath = path.resolve(clientRoot, apiPath ?? "input/api.json");
    if (!fs.existsSync(filePath)) {
        throw new Error(`API configuration not found: ${filePath}`);
    }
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

export function createFileSyncEndpoint(options = {}) {
    const clientRoot = path.resolve(options.clientRoot ?? process.cwd());
    const outputRoot = path.resolve(options.outputRoot ?? path.join(clientRoot, "output"));
    const api = readApiConfig(clientRoot, options.apiPath);
    const strategy = api.strategies?.fs?.["file-sync"];

    if (!strategy) {
        return { created: false, outputRoot };
    }
    if (strategy.method !== "GET") {
        throw new Error(`Unsupported file-sync method: ${strategy.method}`);
    }

    const endpointDir = path.join(outputRoot, "endpoints", "fs");
    const endpointPath = path.join(endpointDir, "routes.js");
    const dataSource = path.resolve(clientRoot, "input", strategy.dataFile);
    const dataTarget = path.resolve(outputRoot, strategy.dataFile);
    const relativeDataPath = path.relative(endpointDir, dataTarget).split(path.sep).join("/");
    const importPath = relativeDataPath.startsWith(".") ? relativeDataPath : `./${relativeDataPath}`;

    if (!fs.existsSync(dataSource)) {
        throw new Error(`File-sync data JSON not found: ${dataSource}`);
    }

    // 1. Filesystem: directories and data file copy
    fs.mkdirSync(path.dirname(dataTarget), { recursive: true });
    fs.copyFileSync(dataSource, dataTarget);
    fs.mkdirSync(endpointDir, { recursive: true });

    // 2. JavaScript generation: AST JSON template -> astring serialization
    const routePath = strategy.path ?? "/file-sync";
    const ast = deepClone(JSON.parse(fs.readFileSync(templatePath, "utf8")));

    replaceLiteral(ast, "__DATA_IMPORT__", importPath);
    replaceLiteral(ast, "__ROUTE_PATH__", routePath);

    fs.writeFileSync(endpointPath, generate(ast), "utf8");

    return { created: true, endpointPath, dataTarget, outputRoot };
}

export default createFileSyncEndpoint;
