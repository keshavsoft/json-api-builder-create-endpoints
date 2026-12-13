import fs from "node:fs";
import path from "node:path";
import endPointFunc from "./createFilesAndContent/index.js";

function readJson(filePath) {
    if (!fs.existsSync(filePath)) throw new Error(`Required JSON file not found: ${filePath}`);
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function startFunc({ outputRoot, inputRoot }) {
    const api = readJson(path.resolve(inputRoot, "api.json"));
    const generated = [];

    function visit(node, segments = []) {
        for (const [name, value] of Object.entries(node ?? {})) {
            if (!value || typeof value !== "object" || Array.isArray(value)) continue;
            if (Array.isArray(value.endpoints) && value.resource) {

                endPointFunc({
                    outputRoot, inputRoot, value,
                    generated, segments, name
                });

                continue;
            }
            visit(value, [...segments, name]);
        };
    };

    visit(api.routes, [api.root ?? "api"]);
    return { generated, outputRoot };
};

export default startFunc;