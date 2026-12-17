import endPointFunc from "./createFilesAndContent/index.js";

function startFunc({ outputRoot, inputRoot, api }) {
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

    visit(api?.routes, [api?.root].filter(Boolean));

    return { generated, outputRoot };
};

export default startFunc;