import fs from "node:fs";
import path from "node:path";
import firstFolders from "./firstFolders/index.js";
import routeFile from "./routeFile.js";

function startFunc({ outputRoot, value, generated, segments, name }) {
    const resource = value.resource;
    const idField = value.idField ?? "id";
    const dataFile = value.dataFile ?? `data/${resource}.json`;

    const endpointDir = path.join(outputRoot, ...segments, name);
    const handlersDir = path.join(endpointDir, "handlers");
    const targetData = path.resolve(outputRoot, dataFile);

    firstFolders({
        handlersDir, targetData, endpoints: value.endpoints, idField
    });

    const createdRouteFile = routeFile({
        endpoints: value.endpoints,
        endpointDir, dataFileTarget: targetData
    });

    generated.push(createdRouteFile);
};

export default startFunc;