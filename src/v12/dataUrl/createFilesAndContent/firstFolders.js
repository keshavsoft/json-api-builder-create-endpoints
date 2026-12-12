import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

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

function startFunc({ handlersDir, targetData, sourceData, endpoints, idField }) {
    fs.mkdirSync(handlersDir, { recursive: true });
    fs.mkdirSync(path.dirname(targetData), { recursive: true });
    fs.copyFileSync(sourceData, targetData);

    const writtenOps = new Set();
    for (const endpoint of endpoints) {
        if (!writtenOps.has(endpoint.operation)) {
            writtenOps.add(endpoint.operation);
            writeHandlerFile({
                handlersDir,
                idField,
                op: endpoint.operation,
            });
        }
    };
};

export default startFunc;