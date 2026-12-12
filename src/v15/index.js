import flatJson from "./flatJson/index.js";

export function createEndpoints(options = {}) {
    return flatJson(options);
}

export default createEndpoints;
