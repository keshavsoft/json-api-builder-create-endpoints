import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "astring";

const templatesDir = fileURLToPath(new URL("../../../templates", import.meta.url));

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

function startFunc({ handlersDir, idField, op, request = {}, response = {} }) {
    const handlerTemplate = path.join(templatesDir, "handlers", `${op}.json`);
    if (!fs.existsSync(handlerTemplate)) {
        throw new Error(`Unsupported endpoint operation: ${op}`);
    }

    const ast = readJson(handlerTemplate);
    replaceLiteral(ast, "__ID_FIELD__", idField);

    const requestType = request.type ?? "json";
    if (!["json", "form"].includes(requestType)) {
        throw new Error(`Unsupported request type: ${requestType}`);
    }
    const responseType = response.type ?? "json";
    if (!["json", "redirect"].includes(responseType)) {
        throw new Error(`Unsupported response type: ${responseType}`);
    }

    function visit(node) {
        if (!node || typeof node !== "object") return;
        if (requestType === "form" && node.type === "MemberExpression"
            && node.object?.type === "MemberExpression"
            && node.object.object?.name === "c"
            && node.object.property?.name === "req"
            && node.property?.name === "json") {
            node.property.name = "parseBody";
        }
        if (responseType === "redirect" && node.type === "CallExpression"
            && node.callee?.type === "MemberExpression"
            && node.callee.object?.name === "c"
            && node.callee.property?.name === "json") {
            node.callee.property.name = "redirect";
            node.arguments = [
                { type: "Literal", value: response.location, raw: JSON.stringify(response.location) },
                { type: "Literal", value: response.status ?? 303, raw: String(response.status ?? 303) }
            ];
        }
        for (const value of Object.values(node)) {
            if (Array.isArray(value)) value.forEach(visit);
            else if (value && typeof value === "object") visit(value);
        }
    }
    visit(ast);

    if (responseType === "redirect" && !response.location) {
        throw new Error(`Redirect response for ${op} requires response.location`);
    }

    const handlerFile = path.join(handlersDir, `${op}.js`);
    fs.writeFileSync(handlerFile, generate(ast), "utf8");
    return handlerFile;
};

export default startFunc;