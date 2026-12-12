import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";
import routeFile from "./routeFile.js";

const templatesDir = fileURLToPath(new URL("../templates", import.meta.url));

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

function startFunc({ outputRoot, inputRoot, value, generated, segments, name }) {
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
    };

    const createdRouteFile = routeFile({
        endpoints: value.endpoints,
        endpointDir, dataFileTarget: targetData
    });

    generated.push(createdRouteFile);
};

export default startFunc;