# V15 isolated test scenarios

Each numbered folder is an independent scenario. Every scenario owns its `input/api.json`,
data fixture, `index.test.js`, README, and generated `output/` directory.

Run one scenario from the package root:

```bash
node --test test/v15/01-create-json-default/index.test.js
```

Run all V15 scenarios:

```bash
node --test "test/v15/**/*.test.js"
```

These tests target the current V15 generator interface. Data-file locations are supplied
through each resource's `dataFile` property. The proposed `x-keshavsoft.storage` resolver
is not yet implemented in V15, so these scenarios do not claim to verify that future
configuration.
