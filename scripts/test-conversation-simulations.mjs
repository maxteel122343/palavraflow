import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const readJson = async (path) =>
  JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));

const simulationFile = process.argv[2]
  ? readFile(resolve(process.cwd(), process.argv[2]), "utf8").then(JSON.parse)
  : readJson("../tests/conversation-simulations.id.json");
const [vocabulary, simulations, methodology] = await Promise.all([
  readJson("../vocabulary.json"),
  simulationFile,
  readFile(new URL("../METODOLOGIA_VOCABULARIO.md", import.meta.url), "utf8")
]);

const coreSection = methodology
  .split("### Etapa 1 — Núcleo piloto de 50 palavras")[1]
  ?.split("### Etapa 2")[0];

if (!coreSection) {
  throw new Error("Could not find the 50-word pilot list in METODOLOGIA_VOCABULARIO.md.");
}

const normalize = (term) => term.toLocaleLowerCase(simulations.language_code);
const coreTerms = [...coreSection.matchAll(/`([^`]+)`/gu)].map((match) =>
  normalize(match[1])
);
const coreSet = new Set(coreTerms);
const vocabularySet = new Set(
  vocabulary.map((word) => normalize(word.term))
);

if (coreSet.size !== 50 || coreTerms.length !== 50) {
  throw new Error(`Expected 50 unique core terms; found ${coreSet.size}.`);
}

const tokenize = (text) =>
  text
    .replace(/\[[^\]]+\]/gu, " ")
    .replace(/^[AB]:\s*/u, "")
    .match(/\p{L}+/gu)
    ?.map(normalize) ?? [];

let totalTokens = 0;
let totalCoreTokens = 0;
let failed = false;
const usedVocabularyTerms = new Set();
const coreUsage = new Map(
  coreTerms.map((term) => [term, { scenarios: new Set(), occurrences: 0 }])
);
const expansionUsage = new Map();

for (const scenario of simulations.scenarios) {
  const tokens = scenario.turns.flatMap(tokenize);
  const outOfPackage = [...new Set(tokens.filter((token) => !vocabularySet.has(token)))];
  const outsideCore = [...new Set(tokens.filter((token) => !coreSet.has(token)))];
  const coreCount = tokens.filter((token) => coreSet.has(token)).length;
  const coverage = tokens.length ? ((coreCount / tokens.length) * 100).toFixed(1) : "0.0";

  totalTokens += tokens.length;
  totalCoreTokens += coreCount;

  for (const token of tokens) {
    if (vocabularySet.has(token)) {
      usedVocabularyTerms.add(token);
    }
    const usage = coreSet.has(token) ? coreUsage.get(token) : expansionUsage.get(token);
    if (usage) {
      usage.occurrences += 1;
      usage.scenarios.add(scenario.id);
    } else if (vocabularySet.has(token)) {
      expansionUsage.set(token, {
        scenarios: new Set([scenario.id]),
        occurrences: 1
      });
    }
  }

  console.log(
    `${scenario.id}: core ${coverage}% (${coreCount}/${tokens.length}); ` +
      `outside core: ${outsideCore.join(", ") || "none"}`
  );

  if (outOfPackage.length) {
    failed = true;
    console.error(`  Not in the 200-word package: ${outOfPackage.join(", ")}`);
  }
}

const totalCoverage = totalTokens
  ? ((totalCoreTokens / totalTokens) * 100).toFixed(1)
  : "0.0";
const packageCoverage = ((usedVocabularyTerms.size / vocabulary.length) * 100).toFixed(1);
const unusedTerms = vocabulary
  .filter((word) => !usedVocabularyTerms.has(normalize(word.term)))
  .map((word) => word.term);
console.log(`Overall core coverage: ${totalCoverage}% (${totalCoreTokens}/${totalTokens})`);
console.log(`Full-package coverage: ${packageCoverage}% (${usedVocabularyTerms.size}/${vocabulary.length})`);
console.log(`Known intent gaps: ${simulations.known_gaps.length}`);
if (unusedTerms.length) {
  console.log(`Not exercised in these conversations: ${unusedTerms.join(", ")}`);
}

const repeatedCore = [...coreUsage.entries()]
  .filter(([, usage]) => usage.scenarios.size >= 2)
  .map(([term, usage]) => `${term} (${usage.scenarios.size})`)
  .sort();
const lowerPriorityHere = [...coreUsage.entries()]
  .filter(([, usage]) => usage.scenarios.size < 2)
  .map(([term, usage]) => `${term} (${usage.scenarios.size})`)
  .sort();
const expansionCandidates = [...expansionUsage.entries()]
  .filter(([, usage]) => usage.scenarios.size >= 2)
  .map(([term, usage]) => `${term} (${usage.scenarios.size})`)
  .sort();

console.log(`\n+ Core terms used in 2+ scenarios: ${repeatedCore.join(", ") || "none"}`);
console.log(
  `- Lower priority in this scenario set only (0-1): ${lowerPriorityHere.join(", ") || "none"}`
);
console.log(
  `+ Expansion candidates used in 2+ scenarios: ${expansionCandidates.join(", ") || "none"}`
);
console.log("No term is automatically marked for deletion; low exposure is not proof of low value.");

if (simulations.coverage_target === "package-200" && unusedTerms.length) {
  failed = true;
  console.error("The full-package simulation set must exercise all 200 current terms.");
}
if (failed) {
  process.exitCode = 1;
}
