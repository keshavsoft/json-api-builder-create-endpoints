import individual from "./individual/index.js";
import dataUrl from "./dataUrl/index.js";

const styles = {
    individual,
    dataUrl,
};

export function createEndpoints(options = {}) {
    const style = options.style ?? "individual";
    const runner = styles[style];
    if (!runner) {
        throw new Error(`Unsupported style: ${style}`);
    }
    return runner(options);
}

export default createEndpoints;
