import writeHandlerFile from "./writeHandlerFile.js";

function startFunc({ handlersDir, endpoints, idField }) {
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