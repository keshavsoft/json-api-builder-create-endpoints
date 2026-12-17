import folders from "./folders.js";
import loopEndpoints from "./loopEndpoints/index.js";

function startFunc({ handlersDir, targetData, endpoints, idField }) {
    folders({ handlersDir, targetData });

    loopEndpoints({ handlersDir, endpoints, idField });
};

export default startFunc;