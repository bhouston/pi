# VerifyScript contracts

This branch adds VerifyScript contracts to pi. Check them with VerifyScript 0.0.24:

```sh
npm ci --ignore-scripts
npm run verify
```

The check verifies 191 functions and methods and ends with no diagnostics. It takes about ten minutes.

The contracts cover five folders: `packages/tui/src`, `packages/ai/src/utils`, `packages/coding-agent/src/utils`, `packages/coding-agent/src/core/tools` and `packages/coding-agent/src/core/compaction`. They describe escape sequences and keys of the terminal, widths and shortened texts, image headers, line endings, paths, versions and the caches of the components. The other folders of the project have no contracts.

`verifyscript.tsconfig.json` names the files with contracts. It leaves out the files that import JSON files with model data, which stop the check. A `@requires` clause names the inputs that a proof covers. Nothing checks the callers that have no contract.

The type `int` comes from `@verifyscript/core`, is only a type and leaves no trace at run time.

`node verifyscript.test.mjs` calls more functions of the same folders with generated inputs. These tests prove nothing.
