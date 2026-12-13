import fs from "node:fs";
import path from "node:path";

function startFunc({ handlersDir, targetData, sourceData }) {
    fs.mkdirSync(handlersDir, { recursive: true });
    fs.mkdirSync(path.dirname(targetData), { recursive: true });
    fs.copyFileSync(sourceData, targetData);
};

export default startFunc;