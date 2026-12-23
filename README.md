# biome-plugin-suitescript example

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/nemchik/biome-plugin-suitescript-example)
[![CI](https://img.shields.io/github/actions/workflow/status/nemchik/biome-plugin-suitescript-example/ci.yml?branch=main&label=CI)](https://github.com/nemchik/biome-plugin-suitescript-example/actions/workflows/ci.yml)

A small SDF-shaped project that shows [biome-plugin-suitescript](https://github.com/nemchik/biome-plugin-suitescript) 2.0 catching problems in SuiteScript 2.1, in JavaScript and TypeScript. Open it in Codespaces, or click **Use this template** to start your own project from it.

## Try it

```sh
npm ci
npm run lint               # minimal: the 3 files NetSuite cannot run
npm run lint:recommended   # recommended: those, plus problems in files NetSuite accepts
npm run lint:strict        # strict: those, plus style preferences and the opt-in noHardcodedSecrets
npm run verify             # what CI runs: each preset reports what this README says
npm run typecheck          # tsc against @hitc/netsuite-types
```

`npm run lint` exits with an error on purpose: the `bad/` folders are there to be reported.

## Start with minimal, then move up

[`biome.json`](biome.json) extends `biome-plugin-suitescript/configs/minimal`. That preset reports only files NetSuite cannot run: it refuses the upload or the script record, or the file throws as it loads. Each of its rules rests on a sandbox verification, and it does not report a file NetSuite accepts, whatever else is wrong with it (two narrow exceptions, a library loaded lazily and an `N/` module missing from its list, are in [ADR 0016](https://github.com/nemchik/biome-plugin-suitescript/blob/main/docs/adr/0016-minimal-reports-only-verified-unrunnable-files.md)). So a working project can turn it on in CI on day one and stop a new or changed file that NetSuite would refuse.

Once `minimal` is clean, move to `recommended`, then `strict`, the way the plugin's [adoption guide](https://github.com/nemchik/biome-plugin-suitescript/blob/main/docs/adopting-in-an-existing-project.md) describes. To switch presets, change the `extends` line in `biome.json`:

```json
{
  "extends": ["biome-plugin-suitescript/configs/recommended"]
}
```

The editor and `npm run lint` follow `biome.json`. To see a preset without editing it, `npm run lint:recommended` and `npm run lint:strict` point Biome at [`configs/recommended.json`](configs/recommended.json) and [`configs/strict.json`](configs/strict.json).

| Preset | Reports | On this repo |
| --- | --- | --- |
| `minimal` | Only files NetSuite cannot run. Biome's own rules are off. | 3 errors, one per file below |
| `recommended` | Those, plus problems in files NetSuite accepts: injection, SuiteScript 1.0 calls, old `@NApiVersion` tags, wasted governance units. Biome's recommended rules are on. | 7 errors, 4 warnings, 1 info |
| `strict` | Those, plus style preferences, and warnings about options and enum members the type definitions don't list. Opt-in rules are in no preset, so `configs/strict.json` adds `noHardcodedSecrets`. | 8 errors, 6 warnings |

Every `good/` file lints clean under all three.

## What is in it

`src/FileCabinet/SuiteScripts/` holds JavaScript and `src/TypeScripts/` holds a TypeScript source, each with the same files in `bad/` and `good/`.

These are the files NetSuite cannot run, so `minimal` reports them:

| Script | `bad/` shows | `good/` shows |
| --- | --- | --- |
| `apiCallInDefine.js` | `search.create` while `define` runs (`noRefusedModuleScopeCalls`) | the search built in `onRequest` |
| `suiteScript21OnlyModule.js` | `N/llm` in a 2.0 script (`noSuiteScript21OnlyDependency`) | the same script tagged 2.1 |
| `misnamedEntryPoint.ts` | a Suitelet that exports `handleRequest` (`requireEntryPoint`) | `export function onRequest` |

NetSuite accepts these files, so only the next presets report them:

| Script | `bad/` shows | `good/` shows |
| --- | --- | --- |
| `concatenatedSuiteQL.js` | request input concatenated into SuiteQL (`noDynamicSuiteQL`, recommended) | a `?` placeholder with `params` |
| `legacyApi.js` | `nlapi*` calls (Biome's `noUndeclaredVariables`, recommended) and `getFieldValue` (`noSuiteScript1Api`, recommended) | N/ modules, reading the record being saved |
| `loadInLoop.js` | `record.load` for each id in a loop (`noLookupInLoop`, recommended) | `record.submitFields`, no load |
| `hardcodedSecret.js` | an API key in source (`noHardcodedSecrets`, opt-in) | the key read from a script parameter |

`minimal` reads TypeScript sources too, as the `define` their build makes: top-level statements as the `define` callback, side-effect imports as its dependencies and runtime exports as the entry points. Lint the sources, never the compiled output. This repo has no build step; [`tsconfig.json`](tsconfig.json) only type-checks.

## How it is configured

- [`biome.json`](biome.json) extends `configs/minimal` and scopes Biome to the script sources with `linter.includes`, so build scripts and config files are not linted. [`configs/`](configs) holds the next two steps, run with `--config-path`; in your own project, change `extends` in `biome.json` instead.
- The `@NApiVersion` and `@NScriptType` checks are lint rules (`requireValidApiVersion`, `noUnsupportedScriptType` and others), so `biome lint` runs them with the rest.
- [`tsconfig.json`](tsconfig.json) type-checks `src/TypeScripts/` against [`@hitc/netsuite-types`](https://github.com/headintheclouddev/typings-suitescript-2.1), with `noUnusedLocals` to catch an entry point you forgot to export.
- [`renovate.json`](renovate.json) keeps `biome-plugin-suitescript` and Biome current, and CI runs weekly, so a plugin release that changes what these scripts report shows up here first.

The plugin's [list of rules](https://github.com/nemchik/biome-plugin-suitescript/blob/main/docs/rules/README.md) has every rule, the preset that enables it and a page with examples. Coming from 1.x? [Upgrading to 2.0](https://github.com/nemchik/biome-plugin-suitescript/blob/main/docs/upgrading-to-2.0.md) lists the renamed rules.

MIT licensed.
