import folders from "./folders.js";
import loopEndpoints from "./loopEndpoints/index.js";

function startFunc({ handlersDir, targetData, sourceData, endpoints, idField }) {
    folders({ handlersDir, targetData, sourceData });

    loopEndpoints({ handlersDir, endpoints, idField });
};

export default startFunc;