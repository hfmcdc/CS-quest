import type { BioCard, BioChapterContent, BioChapterMeta, BioQuestion, BioUnit } from "./types";

/**
 * Biology chapter registry: the 13 chapters of the CBSE Class XII Biology (044) syllabus for 2026-27, in syllabus order.
 * Topic lists are worded as in the official syllabus, and each chapter's content covers those topics and nothing outside them.
 * Not examined in the 2026-27 theory paper, so deliberately not covered: nutrient cycling, ecological succession and the
 * "Environmental Issues" reading material (formative assessment only), and the practicals.
 * To add or change a chapter: edit lib/biology/chapters/<slug>.ts, then run `npm run verify:biology`.
 */
const U6: BioUnit = { numeral: "VI", title: "Reproduction", marks: 16 };
const U7: BioUnit = { numeral: "VII", title: "Genetics and Evolution", marks: 20 };
const U8: BioUnit = { numeral: "VIII", title: "Biology and Human Welfare", marks: 12 };
const U9: BioUnit = { numeral: "IX", title: "Biotechnology and its Applications", marks: 12 };
const U10: BioUnit = { numeral: "X", title: "Ecology and Environment", marks: 10 };

const FEATURES = ["revise", "cards", "practice", "challenge"] as const;

export const BIO_CHAPTERS: BioChapterMeta[] = [
  {
    slug: "sexual-reproduction-in-flowering-plants", number: 1, title: "Sexual Reproduction in Flowering Plants", short: "Flowering Plants", unit: U6,
    desc: "Flower structure, gametophytes, pollination, double fertilisation, endosperm, embryo, seed and fruit, and special modes of reproduction.",
    topics: ["Flower structure", "Male and female gametophytes", "Pollination", "Outbreeding devices", "Pollen–pistil interaction", "Double fertilisation", "Post-fertilisation events", "Apomixis, parthenocarpy, polyembryony", "Seed dispersal and fruit formation"],
    features: [...FEATURES], load: () => import("./chapters/sexual-reproduction-in-flowering-plants").then((m) => m.content),
  },
  {
    slug: "human-reproduction", number: 2, title: "Human Reproduction", short: "Human Reproduction", unit: U6,
    desc: "Male and female reproductive systems, gametogenesis, the menstrual cycle, fertilisation to implantation, pregnancy, parturition and lactation.",
    topics: ["Male and female reproductive systems", "Testis and ovary anatomy", "Gametogenesis", "Menstrual cycle", "Fertilisation and implantation", "Pregnancy and placenta", "Parturition", "Lactation"],
    features: [...FEATURES], load: () => import("./chapters/human-reproduction").then((m) => m.content),
  },
  {
    slug: "reproductive-health", number: 3, title: "Reproductive Health", short: "Reproductive Health", unit: U6,
    desc: "Reproductive health and STDs, birth control and MTP, amniocentesis, infertility and assisted reproductive technologies.",
    topics: ["Need for reproductive health", "Sexually transmitted diseases", "Birth control and contraception", "MTP", "Amniocentesis", "Infertility", "IVF, ZIFT, GIFT"],
    features: [...FEATURES], load: () => import("./chapters/reproductive-health").then((m) => m.content),
  },
  {
    slug: "principles-of-inheritance-and-variation", number: 4, title: "Principles of Inheritance and Variation", short: "Inheritance", unit: U7,
    desc: "Mendelian inheritance and its deviations, chromosome theory, sex determination, linkage, sex-linked inheritance and genetic disorders.",
    topics: ["Mendelian inheritance", "Incomplete dominance and co-dominance", "Multiple alleles and blood groups", "Pleiotropy and polygenic inheritance", "Chromosome theory", "Sex determination", "Linkage and crossing over", "Sex-linked inheritance", "Thalassemia", "Chromosomal disorders"],
    features: [...FEATURES], load: () => import("./chapters/principles-of-inheritance-and-variation").then((m) => m.content),
  },
  {
    slug: "molecular-basis-of-inheritance", number: 5, title: "Molecular Basis of Inheritance", short: "Molecular Basis", unit: U7,
    desc: "DNA as genetic material, structure of DNA and RNA, packaging, replication, transcription, genetic code, translation, lac operon, genome projects and DNA fingerprinting.",
    topics: ["DNA as genetic material", "Structure of DNA and RNA", "DNA packaging", "DNA replication", "Central Dogma", "Transcription", "Genetic code", "Translation", "lac operon", "Human and rice genome projects", "DNA fingerprinting"],
    features: [...FEATURES], load: () => import("./chapters/molecular-basis-of-inheritance").then((m) => m.content),
  },
  {
    slug: "evolution", number: 6, title: "Evolution", short: "Evolution", unit: U7,
    desc: "Origin of life, evidences for evolution, Darwin and the modern synthetic theory, natural selection, gene flow, genetic drift, Hardy–Weinberg principle, adaptive radiation and human evolution.",
    topics: ["Origin of life", "Evidences for evolution", "Darwin's contribution", "Modern synthetic theory", "Mutation and recombination", "Natural selection", "Gene flow and genetic drift", "Hardy–Weinberg principle", "Adaptive radiation", "Human evolution"],
    features: [...FEATURES], load: () => import("./chapters/evolution").then((m) => m.content),
  },
  {
    slug: "human-health-and-disease", number: 7, title: "Human Health and Diseases", short: "Health & Disease", unit: U8,
    desc: "Pathogens and the common human diseases they cause, immunity and vaccines, cancer, HIV and AIDS, and drug and alcohol abuse in adolescence.",
    topics: ["Pathogens and parasites", "Malaria, dengue, chikungunya, filariasis", "Ascariasis, typhoid, pneumonia, common cold", "Amoebiasis, ring worm", "Immunology and vaccines", "Cancer", "HIV and AIDS", "Drug and alcohol abuse"],
    features: [...FEATURES], load: () => import("./chapters/human-health-and-disease").then((m) => m.content),
  },
  {
    slug: "microbes-in-human-welfare", number: 8, title: "Microbes in Human Welfare", short: "Microbes", unit: U8,
    desc: "Microbes in food processing, industrial production, sewage treatment and energy generation, and as bio-control agents and bio-fertilisers; antibiotics.",
    topics: ["Food processing", "Industrial production", "Sewage treatment", "Energy generation", "Bio-control agents", "Bio-fertilisers", "Antibiotics"],
    features: [...FEATURES], load: () => import("./chapters/microbes-in-human-welfare").then((m) => m.content),
  },
  {
    slug: "biotechnology-principles-and-processes", number: 9, title: "Biotechnology: Principles and Processes", short: "Biotech Principles", unit: U9,
    desc: "Genetic engineering and recombinant DNA technology: tools, vectors, host cells, the steps of rDNA technology and downstream processing.",
    topics: ["Genetic engineering", "Recombinant DNA technology"],
    features: [...FEATURES], load: () => import("./chapters/biotechnology-principles-and-processes").then((m) => m.content),
  },
  {
    slug: "biotechnology-and-its-applications", number: 10, title: "Biotechnology and its Applications", short: "Biotech Applications", unit: U9,
    desc: "Human insulin and vaccine production, stem cell technology, gene therapy, Bt crops, transgenic animals, biosafety, biopiracy and patents.",
    topics: ["Human insulin and vaccine production", "Stem cell technology", "Gene therapy", "GMOs and Bt crops", "Transgenic animals", "Biosafety issues", "Biopiracy and patents"],
    features: [...FEATURES], load: () => import("./chapters/biotechnology-and-its-applications").then((m) => m.content),
  },
  {
    slug: "organisms-and-populations", number: 11, title: "Organisms and Populations", short: "Populations", unit: U10,
    desc: "Population interactions (mutualism, competition, predation, parasitism) and population attributes: growth, birth rate, death rate and age distribution.",
    topics: ["Mutualism", "Competition", "Predation", "Parasitism", "Population growth", "Birth rate and death rate", "Age distribution"],
    features: [...FEATURES], load: () => import("./chapters/organisms-and-populations").then((m) => m.content),
  },
  {
    slug: "ecosystem", number: 12, title: "Ecosystem", short: "Ecosystem", unit: U10,
    desc: "Ecosystem patterns and components, productivity, decomposition, energy flow and ecological pyramids.",
    topics: ["Patterns and components", "Productivity", "Decomposition", "Energy flow", "Pyramids of number, biomass, energy"],
    features: [...FEATURES], load: () => import("./chapters/ecosystem").then((m) => m.content),
  },
  {
    slug: "biodiversity-and-its-conservation", number: 13, title: "Biodiversity and its Conservation", short: "Biodiversity", unit: U10,
    desc: "Concept, patterns and importance of biodiversity, its loss, and conservation: hotspots, Red Data Book, sacred groves, biosphere reserves, national parks, sanctuaries and Ramsar sites.",
    topics: ["Concept, patterns, importance", "Loss of biodiversity", "Biodiversity conservation", "Hotspots", "Endangered organisms and extinction", "Red Data Book", "Sacred groves", "Biosphere reserves, national parks, sanctuaries, Ramsar sites"],
    features: [...FEATURES], load: () => import("./chapters/biodiversity-and-its-conservation").then((m) => m.content),
  },
];

export function bioChapter(slug: string): BioChapterMeta | undefined {
  return BIO_CHAPTERS.find((c) => c.slug === slug);
}

export const bioChapterHref = (slug: string) => `/biology/${slug}`;

/** Chapters grouped by CBSE unit, in syllabus order, for the home screen. */
export function bioUnits(): { unit: BioUnit; chapters: BioChapterMeta[] }[] {
  const out: { unit: BioUnit; chapters: BioChapterMeta[] }[] = [];
  for (const ch of BIO_CHAPTERS) {
    const last = out[out.length - 1];
    if (last && last.unit.numeral === ch.unit.numeral) last.chapters.push(ch);
    else out.push({ unit: ch.unit, chapters: [ch] });
  }
  return out;
}

// ---- past-year questions ----
/**
 * Past-year board questions live one file per exam year in ./pyq (y2026.ts, y2025.ts, ...). Each file exports
 * PYQ (questions by chapter slug) and PYQ_CARDS (flashcards by chapter slug). A year with no file yet is skipped,
 * so adding a year is a new-file-only change. They are merged in here, so `npm run verify:biology` still checks
 * only the hand-written chapter content.
 */
const PYQ_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016];
interface PyqFile { PYQ: Record<string, BioQuestion[]>; PYQ_CARDS: Record<string, BioCard[]> }

async function withPyq(slug: string, c: BioChapterContent): Promise<BioChapterContent> {
  const files = await Promise.all(PYQ_YEARS.map((y) => import(`./pyq/y${y}`).then((m) => m as PyqFile).catch(() => null)));
  const qs: BioQuestion[] = [];
  const cards: BioCard[] = [];
  for (const f of files) {
    if (!f) continue;
    qs.push(...(f.PYQ[slug] ?? []));
    cards.push(...(f.PYQ_CARDS[slug] ?? []));
  }
  if (!qs.length && !cards.length) return c;
  return {
    ...c,
    questions: [...c.questions, ...qs.filter((q) => !q.challenge)],
    challenge: [...c.challenge, ...qs.filter((q) => q.challenge)],
    cards: [...c.cards, ...cards],
  };
}

// ---- on-demand content cache (memory only; the browser/service worker caches the JS chunk) ----
const loaded = new Map<string, BioChapterContent>();
const inflight = new Map<string, Promise<BioChapterContent>>();

export function cachedBioContent(slug: string): BioChapterContent | undefined {
  return loaded.get(slug);
}

export function loadBioContent(slug: string): Promise<BioChapterContent> {
  const hit = loaded.get(slug);
  if (hit) return Promise.resolve(hit);
  const pending = inflight.get(slug);
  if (pending) return pending;
  const meta = bioChapter(slug);
  if (!meta) return Promise.reject(new Error(`Unknown biology chapter ${slug}`));
  const p = meta
    .load()
    .then((c) => withPyq(slug, c))
    .then((c) => { loaded.set(slug, c); inflight.delete(slug); return c; })
    .catch((e) => { inflight.delete(slug); throw e; });
  inflight.set(slug, p);
  return p;
}
