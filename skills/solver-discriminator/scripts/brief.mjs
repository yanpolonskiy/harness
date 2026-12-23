import { readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const text = x => typeof x === 'string' && x.trim().length > 0;
const list = x => Array.isArray(x) && x.every(text);
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => new Set(values.map(v => v.trim().toLowerCase())).size === values.length;
const keys = (obj, allowed, subject) => {
  requireValue(record(obj) && Object.keys(obj).every(k => allowed.includes(k)), 'Unexpected field in ' + subject);
};
const validCommon = (c) => {
  keys(c, ['question', 'inScope', 'outOfScope', 'sources', 'rules', 'authority', 'projectPolicy'], 'common brief');
  requireValue(text(c.question) && text(c.authority), 'Question and decision authority required');
  requireValue(list(c.inScope) && c.inScope.length > 0 && list(c.outOfScope), 'In/out scope required');
  requireValue(list(c.sources) && c.sources.length > 0 && unique(c.sources), 'Unique primary source references required');
  requireValue(list(c.rules) && c.rules.length > 0, 'Common rules required');
  requireValue(c.projectPolicy === undefined || list(c.projectPolicy), 'Invalid project policy');
};
const alternatives = (x, central) => {
  const a = x.alternatives;
  requireValue(Array.isArray(a) && a.length > 0 && a.every(v => record(v) && text(v.option) && text(v.tradeoff)), 'Alternatives require option and tradeoff');
  requireValue(unique(a.map(v => v.option)), 'Alternatives must be distinct');
  requireValue(a.length >= 3 || text(x.fewerAlternativesReason), 'Three alternatives or specific exception required');
  if (central) for (const v of a) {
    keys(v, ['option', 'advantage', 'tradeoff', 'failureScenarios', 'fewerFailureScenariosReason'], 'choice alternative');
    requireValue(text(v.advantage), 'Choice alternative requires advantage');
    requireValue(list(v.failureScenarios) && unique(v.failureScenarios), 'Distinct failure scenarios required');
    requireValue(v.failureScenarios.length >= 3 || text(v.fewerFailureScenariosReason), 'Three failure scenarios per alternative or specific exception required');
  } else {
    for (const v of a) keys(v, ['option', 'tradeoff'], 'finding alternative');
  }
};
export function validateSolverReport(a) {
  keys(a, ['status', 'findings', 'choices', 'unknowns'], 'solver report');
  requireValue(a.status === 'completed' && Array.isArray(a.findings) && Array.isArray(a.choices) && list(a.unknowns), 'Completed A report required');
  for (const f of a.findings) {
    keys(f, ['id', 'severity', 'evidence', 'fact', 'consequence', 'uncertainty', 'alternatives', 'fewerAlternativesReason'], 'finding');
    requireValue([f.id, f.severity, f.fact, f.consequence, f.uncertainty].every(text) && list(f.evidence) && f.evidence.length > 0, 'Finding requires ID, severity, evidence, fact, consequence and uncertainty');
    alternatives(f, false);
  }
  for (const c of a.choices) {
    keys(c, ['id', 'question', 'decisionOwner', 'alternatives', 'fewerAlternativesReason'], 'choice');
    requireValue(text(c.id) && text(c.question) && text(c.decisionOwner), 'Choice requires ID, question and decision owner');
    alternatives(c, true);
  }
  requireValue(unique([...a.findings, ...a.choices].map(x => x.id)), 'Finding and choice IDs must be unique');
}
export function buildBrief(phase, common, report) {
  validCommon(common);
  if (phase === 'a') {
    requireValue(report === undefined, 'Blind A must not receive an earlier report');
    return { role: 'blind-solver', common: structuredClone(common) };
  }
  requireValue(phase === 'b', 'Expected phase a or b');
  validateSolverReport(report);
  return { role: 'independent-discriminator', common: structuredClone(common), completedSolverReport: structuredClone(report) };
}
function main(argv) {
  const [phase, commonFile, reportFile] = argv;
  requireValue((phase === 'a' && argv.length === 2) || (phase === 'b' && argv.length === 3),
    'Usage: node brief.mjs a common.json | b common.json completed-a.json');
  const load = path => JSON.parse(readFileSync(path, 'utf8'));
  const brief = buildBrief(phase, load(commonFile), reportFile ? load(reportFile) : undefined);
  console.log(JSON.stringify(brief, null, 2));
}
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 2; }
}
