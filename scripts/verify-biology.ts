/* Content verification for Biology.  Run:  npm run verify:biology
 * - structure: unique ids, 4 distinct options, the answer is one of the options, Assertion-Reason items use the standard four options
 * - syllabus: every topic of the CBSE 2026-27 Class XII Biology (044) syllabus is present in the chapter's notes and cards,
 *   and nothing the syllabus leaves out (practicals, nutrient cycling, succession, ...) has crept into the notes or explanations
 * - balance: correct answers are spread across option positions so the key is not guessable
 */
import { BIO_CHAPTERS, bioUnits } from "../lib/biology/chapters";
import { AR } from "../lib/biology/helpers";
import type { BioChapterContent, BioQuestion } from "../lib/biology/types";

let fails = 0;
const bad = (m: string) => { fails++; console.error("  ✗ " + m); };

/** Required content per chapter, taken from the official syllabus wording (matched case-insensitively against notes + cards + questions). */
const SYLLABUS: Record<string, string[]> = {
  "sexual-reproduction-in-flowering-plants": ["gametophyte", "pollination", "outbreeding", "pollen–pistil", "double fertilisation", "endosperm", "embryo", "seed", "fruit", "apomixis", "parthenocarpy", "polyembryony", "seed dispersal", "tapetum", "embryo sac", "autogamy", "geitonogamy", "xenogamy", "self-incompatibility"],
  "human-reproduction": ["testis", "ovary", "spermatogenesis", "oogenesis", "menstrual", "fertilisation", "blastocyst", "implantation", "placenta", "parturition", "lactation", "leydig", "sertoli", "oxytocin"],
  "reproductive-health": ["sexually transmitted", "birth control", "contraception", "mtp", "amniocentesis", "infertility", "ivf", "zift", "gift", "iud", "condom"],
  "principles-of-inheritance-and-variation": ["mendel", "incomplete dominance", "co-dominance", "multiple alleles", "blood group", "pleiotropy", "polygenic", "chromosom", "sex determination", "honey bee", "linkage", "crossing over", "haemophilia", "colour blindness", "thalassemia", "down's", "turner's", "klinefelter's"],
  "molecular-basis-of-inheritance": ["griffith", "hershey", "dna", "rna", "packaging", "nucleosome", "replication", "central dogma", "transcription", "genetic code", "translation", "lac operon", "human genome", "rice", "fingerprinting", "vntr"],
  "evolution": ["origin of life", "miller", "palaeontology", "comparative anatomy", "embryology", "molecular", "darwin", "synthetic theory", "mutation", "recombination", "natural selection", "stabilising", "directional", "disruptive", "gene flow", "genetic drift", "hardy", "adaptive radiation", "human evolution", "homo"],
  "human-health-and-disease": ["pathogen", "malaria", "dengue", "chikungunya", "filariasis", "ascariasis", "typhoid", "pneumonia", "common cold", "amoebiasis", "ring worm", "vaccine", "cancer", "hiv", "aids", "adolescence", "alcohol"],
  "microbes-in-human-welfare": ["food processing", "industrial", "sewage", "energy", "bio-control", "bio-fertiliser", "antibiotic", "biogas", "bod", "rhizobium", "judicious"],
  "biotechnology-principles-and-processes": ["genetic engineering", "recombinant dna", "restriction", "ligase", "vector", "competent", "pcr", "electrophoresis", "downstream"],
  "biotechnology-and-its-applications": ["insulin", "vaccine", "stem cell", "gene therapy", "genetically modified", "bt", "transgenic", "biosafety", "biopiracy", "patent"],
  "organisms-and-populations": ["mutualism", "competition", "predation", "parasitism", "growth", "birth rate", "death rate", "age distribution"],
  "ecosystem": ["pattern", "component", "productivity", "decomposition", "energy flow", "pyramid", "number", "biomass", "energy"],
  "biodiversity-and-its-conservation": ["concept", "patterns", "importance", "loss", "conservation", "hotspot", "endangered", "extinction", "red data book", "sacred grove", "biosphere reserve", "national park", "sanctuar", "ramsar"],
};

/** Terms the 2026-27 syllabus does not include for these chapters. They must not appear in notes, cards or explanations. */
const OUT_OF_SYLLABUS: Record<string, string[]> = {
  "ecosystem": ["nutrient cycling", "ecological succession", "biogeochemical"],
  "organisms-and-populations": ["commensalism", "amensalism", "adaptations to abiotic"],
  "reproductive-health": ["icsi", "artificial insemination", "intracytoplasmic"],
  "principles-of-inheritance-and-variation": ["sickle", "phenylketonuria"],
  "molecular-basis-of-inheritance": ["rna world"],
  "biotechnology-and-its-applications": ["rna interference", "rnai"],
};

const flat = (c: BioChapterContent, withQuestions: boolean) => {
  const parts: string[] = [];
  for (const s of c.sections) {
    parts.push(s.title);
    if (s.kind === "table") { parts.push(...s.head, ...s.rows.flat(), s.note ?? ""); }
    else s.items.forEach((i) => parts.push(i.label ?? "", i.body));
  }
  c.cards.forEach((k) => parts.push(k.tag, k.front, k.back));
  if (withQuestions) [...c.questions, ...c.challenge].forEach((q) => parts.push(q.text, q.answer, q.why, q.hint, ...q.options));
  return parts.join(" \n ").toLowerCase();
};

const ids = new Set<string>();
const checkQ = (slug: string, q: BioQuestion, challenge: boolean) => {
  const w = `${slug}/${q.id}`;
  if (ids.has(q.id)) bad(`${w}: duplicate id`); ids.add(q.id);
  if (!q.id.startsWith(`bio-${slug}-`)) bad(`${w}: id must start with bio-${slug}-`);
  if (![1, 2, 3].includes(q.level)) bad(`${w}: bad level`);
  if (!q.text.trim() || !q.why.trim() || !q.hint.trim() || !q.tag.trim()) bad(`${w}: empty field`);
  if (q.options.length !== 4) bad(`${w}: needs exactly 4 options`);
  if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== q.options.length) bad(`${w}: duplicate options`);
  if (q.options.some((o) => !o.trim())) bad(`${w}: blank option`);
  if (q.options.filter((o) => o === q.answer).length !== 1) bad(`${w}: answer must equal exactly one option`);
  if (!!q.challenge !== challenge) bad(`${w}: challenge flag mismatch`);
  const isAR = q.text.startsWith("Assertion");
  if (isAR) {
    if (!challenge) bad(`${w}: assertion-reason belongs in challenge`);
    if (!q.text.includes("\nReason (R):")) bad(`${w}: missing Reason line`);
    if (q.options.some((o, i) => o !== AR[i])) bad(`${w}: assertion-reason options must be the standard four, in order`);
  }
  if (q.why.includes("choose the option") || q.why.includes("is not offered")) bad(`${w}: explanation reads like a draft note`);
};

const answerPos: number[] = [0, 0, 0, 0];
let totalQ = 0, totalX = 0, totalC = 0;

if (BIO_CHAPTERS.length !== 13) bad(`expected 13 chapters, found ${BIO_CHAPTERS.length}`);
BIO_CHAPTERS.forEach((m, i) => { if (m.number !== i + 1) bad(`${m.slug}: chapter number ${m.number} is out of syllabus order (expected ${i + 1})`); });
const unitMarks = Object.fromEntries(bioUnits().map(({ unit }) => [unit.numeral, unit.marks]));
if (JSON.stringify(unitMarks) !== JSON.stringify({ VI: 16, VII: 20, VIII: 12, IX: 12, X: 10 })) bad(`unit marks do not match the syllabus: ${JSON.stringify(unitMarks)}`);
if (Object.values(unitMarks).reduce((a, b) => a + b, 0) !== 70) bad("unit marks must total 70");

async function main() {
  for (const m of BIO_CHAPTERS) {
    console.log(`Chapter ${m.number}: ${m.title}`);
    const c = await m.load();
    if (!m.desc.trim() || m.topics.length === 0) bad(`${m.slug}: empty description or topic list`);
    if (c.sections.length < 6) bad(`${m.slug}: needs at least 6 note sections`);
    if (c.cards.length < 14) bad(`${m.slug}: needs at least 14 flashcards (has ${c.cards.length})`);
    if (c.questions.length < 14) bad(`${m.slug}: needs at least 14 practice questions (has ${c.questions.length})`);
    if (c.challenge.length < 6) bad(`${m.slug}: needs at least 6 challenge questions (has ${c.challenge.length})`);
    for (const lvl of [1, 2, 3]) if (!c.questions.some((q) => q.level === lvl)) bad(`${m.slug}: no level ${lvl} practice question`);
    c.questions.forEach((q) => { checkQ(m.slug, q, false); answerPos[q.options.indexOf(q.answer)]++; });
    c.challenge.forEach((q) => checkQ(m.slug, q, true));
    c.cards.forEach((k) => { if (ids.has(k.id)) bad(`${m.slug}/${k.id}: duplicate id`); ids.add(k.id); if (!k.front.trim() || !k.back.trim()) bad(`${m.slug}/${k.id}: empty card`); });
    if (new Set(c.cards.map((k) => k.front)).size !== c.cards.length) bad(`${m.slug}: duplicate flashcard fronts`);
    if (new Set(c.questions.map((q) => q.text)).size !== c.questions.length) bad(`${m.slug}: duplicate question text`);
    // syllabus coverage and scope
    const all = flat(c, true);
    for (const kw of SYLLABUS[m.slug] ?? []) if (!all.includes(kw.toLowerCase())) bad(`${m.slug}: syllabus topic "${kw}" is not covered`);
    if (!SYLLABUS[m.slug]) bad(`${m.slug}: no syllabus checklist`);
    const notes = flat(c, false) + " " + [...c.questions, ...c.challenge].map((q) => `${q.text} ${q.why}`.toLowerCase()).join(" ");
    for (const kw of OUT_OF_SYLLABUS[m.slug] ?? []) if (notes.includes(kw.toLowerCase())) bad(`${m.slug}: "${kw}" is outside the 2026-27 syllabus`);
    if (/[—]/.test(JSON.stringify(c))) bad(`${m.slug}: contains an em dash`);
    totalQ += c.questions.length; totalX += c.challenge.length; totalC += c.cards.length;
  }
  const n = answerPos.reduce((a, b) => a + b, 0);
  answerPos.forEach((k, i) => { if (k / n > 0.4 || k / n < 0.1) bad(`correct answers sit in position ${i + 1} ${(100 * k / n).toFixed(0)}% of the time; rebalance`); });
  console.log(`\n${BIO_CHAPTERS.length} chapters · ${totalQ} practice · ${totalX} challenge · ${totalC} flashcards · answer positions ${answerPos.join("/")}`);
  if (fails) { console.error(`\n${fails} problem(s)`); process.exit(1); }
  console.log("Biology content checks passed.");
}
main();
