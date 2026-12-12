import fs from "node:fs";
import path from "node:path";
import firstFolders from "./firstFolders/index.js";
import routeFile from "./routeFile.js";

function startFunc({ outputRoot, inputRoot, value, generated, segments, name }) {
    const resource = value.resource;
    const idField = value.idField ?? "id";
    const dataFile = value.dataFile ?? `data/${resource}.json`;
    const sourceData = path.resolve(inputRoot, dataFile);
    if (!fs.existsSync(sourceData)) throw new Error(`Data file for ${resource} not found: ${sourceData}`);

    const endpointDir = path.join(outputRoot, ...segments, name);
    const handlersDir = path.join(endpointDir, "handlers");
    const targetData = path.resolve(outputRoot, dataFile);

    firstFolders({
        handlersDir, targetData, sourceData, endpoints: value.endpoints, idField
    });

    const createdRouteFile = routeFile({
        endpoints: value.endpoints,
        endpointDir, dataFileTarget: targetData
    });

    generated.push(createdRouteFile);
};

export default startFunc;