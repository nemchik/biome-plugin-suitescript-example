// Keeps the example honest: for each preset, the good/ folders must lint clean and the bad/ folders must report
// what the README says they report. CI runs this weekly, so a plugin or Biome release that changes what these
// scripts report shows up here first. Biome's JSON reporter is experimental, so a Biome update can break this
// script before it breaks a finding.
import { spawnSync } from "node:child_process";

const good = ["src/FileCabinet/SuiteScripts/good", "src/TypeScripts/good"];
const bad = ["src/FileCabinet/SuiteScripts/bad", "src/TypeScripts/bad"];

// The findings minimal reports: one per file NetSuite cannot run.
const minimal = [
  ["apiCallInDefine.js", "search.create() cannot be used while the define callback runs"],
  ["suiteScript21OnlyModule.js", "N/llm is SuiteScript 2.1 only"],
  ["misnamedEntryPoint.ts", "exports no Suitelet entry point by name"],
];

const recommended = [
  ...minimal,
  ["concatenatedSuiteQL.js", "not string concatenation"],
  ["legacyApi.js", "The nlapiLoadRecord variable is undeclared"],
  ["legacyApi.js", "'getFieldValue()' is a SuiteScript 1.0 method"],
  ["loadInLoop.js", "record.load() inside a loop"],
  ["suiteScript21OnlyModule.js", "@NApiVersion 2.0 is removed in NetSuite 2028.2"],
];

const strict = [
  ...recommended,
  ["hardcodedSecret.js", "Do not hard-code 'apiKey'"],
];

const presets = [
  // exact: minimal must report nothing else, because it reports only files NetSuite cannot run.
  { name: "minimal", config: "biome.json", expected: minimal, exact: true, counts: { error: 3 } },
  {
    name: "recommended",
    config: "configs/recommended.json",
    expected: recommended,
    counts: { error: 7, warning: 4, info: 1 },
  },
  { name: "strict", config: "configs/strict.json", expected: strict, counts: { error: 8, warning: 6 } },
];

const lint = (config, paths) => {
  const result = spawnSync(
    process.execPath,
    [
      "node_modules/@biomejs/biome/bin/biome",
      "lint",
      `--config-path=${config}`,
      "--reporter=json",
      "--max-diagnostics=none",
      ...paths,
    ],
    { encoding: "utf8" },
  );
  try {
    return JSON.parse(result.stdout).diagnostics;
  } catch {
    throw new Error(`biome lint --config-path=${config} did not print JSON:\n${result.stdout}${result.stderr}`);
  }
};

const formatFinding = (d) => `${d.location?.path ?? "?"}: ${d.category}: ${d.message}`;
const fileOf = (d) => (d.location?.path ?? "").split(/[\\/]/).pop();
const matches = (d, [file, message]) => fileOf(d) === file && d.message.includes(message);

let failed = false;
const fail = (message) => {
  console.error(message);
  failed = true;
};

for (const { name, config, expected, exact, counts } of presets) {
  const goodFindings = lint(config, good);
  if (goodFindings.length > 0) {
    fail(`${name}: good/ should lint clean:\n  ${goodFindings.map(formatFinding).join("\n  ")}`);
  }

  const badFindings = lint(config, bad);
  for (const [file, message] of expected) {
    if (!badFindings.some((d) => matches(d, [file, message]))) {
      fail(`${name}: bad/${file} no longer reports "${message}"`);
    }
  }
  if (exact) {
    const extra = badFindings.filter(
      (d) => !expected.some((e) => matches(d, e)),
    );
    if (extra.length > 0) fail(`${name}: unexpected findings:\n  ${extra.map(formatFinding).join("\n  ")}`);
  }
  // counts must match the "On this repo" column of the README's preset table; update both together.
  const actual = {};
  for (const d of badFindings) actual[d.severity] = (actual[d.severity] ?? 0) + 1;
  if (JSON.stringify(Object.entries(actual).sort()) !== JSON.stringify(Object.entries(counts).sort())) {
    fail(`${name}: bad/ reports ${JSON.stringify(actual)}, expected ${JSON.stringify(counts)}`);
  }
  console.log(`${name}: good/ ${goodFindings.length} findings, bad/ ${badFindings.length} findings`);
}

if (failed) process.exit(1);
console.log("Every preset reports what the README says.");
