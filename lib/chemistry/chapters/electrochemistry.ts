import type { AnsSpec } from "../../physics/types";
import type { ChemCard, ChemChapterContent, ChemConceptQ, ChemLevel, ChemNumQ, ChemQuestion, ChemSection } from "../types";

/**
 * Chapter 2 · Electrochemistry (CBSE Class XII).
 * Scope: electrochemical cells, galvanic cells, standard electrode potential, Nernst equation, Gibbs energy and EMF,
 * conductance, molar conductivity, Kohlrausch's law, electrolysis and Faraday's laws, batteries, fuel cells and corrosion.
 * Constants: F = 96500 C mol⁻¹, R = 8.314 J mol⁻¹ K⁻¹, 2.303RT/F = 0.059 V at 298 K.
 * Every numerical answer is recomputed independently by `npm run verify:chemistry`.
 */

const q = (id: string, tag: string, level: ChemLevel, text: string, options: string[], ans: number, why: string, hint: string, steps?: string[], challenge?: boolean): ChemQuestion =>
  ({ id, tag, level, text, options, answer: options[ans], why, hint, ...(steps ? { steps } : {}), ...(challenge ? { challenge } : {}) });

const AR_OPTIONS = [
  "Both A and R are true and R is the correct explanation of A.",
  "Both A and R are true but R is not the correct explanation of A.",
  "A is true but R is false.",
  "A is false but R is true.",
];
const ar = (id: string, level: ChemLevel, a: string, r: string, ans: number, why: string, hint: string): ChemQuestion =>
  q(id, "Assertion–Reason", level, `Assertion (A): ${a}\nReason (R): ${r}`, AR_OPTIONS, ans, why, hint, undefined, true);

const sections: ChemSection[] = [
  {
    kind: "concepts",
    title: "Galvanic cells",
    items: [
      { label: "Galvanic cell", body: "Converts the chemical energy of a spontaneous redox reaction into electrical energy. Example: the Daniell cell, Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)." },
      { label: "Electrodes", body: "Anode: oxidation, negative terminal. Cathode: reduction, positive terminal. Electrons flow in the external wire from anode to cathode; current flows the other way. Mnemonic: AN OX, RED CAT." },
      { label: "Salt bridge", body: "A U-tube of an inert electrolyte (KCl, KNO₃, NH₄NO₃) in agar or gel. It completes the circuit, keeps both half-cells electrically neutral and minimises the liquid junction potential. KCl cannot be used where Ag⁺ or Pb²⁺ is present (AgCl and PbCl₂ precipitate)." },
      { label: "Cell notation", body: "Anode on the left, cathode on the right: Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s). A single bar marks a phase boundary and a double bar marks the salt bridge." },
      { label: "Electrolytic cell", body: "Uses electrical energy to drive a non-spontaneous reaction. The anode is positive and the cathode is negative. Oxidation is still at the anode." },
    ],
  },
  {
    kind: "concepts",
    title: "Electrode potential and the Nernst equation",
    items: [
      { label: "Standard hydrogen electrode (SHE)", body: "Platinum coated with platinum black, in 1 M H⁺, with H₂ gas at 1 bar and 298 K. Its potential is defined as 0.00 V." },
      { label: "Standard electrode potential E°", body: "Reduction potential of a half-cell under standard conditions (1 M, 1 bar, 298 K) measured against the SHE. A more positive E° means a stronger oxidising agent; a more negative E° means a stronger reducing agent." },
      { label: "Cell EMF", body: "E°cell = E°(cathode) − E°(anode), both taken as reduction potentials. A positive E°cell means the cell reaction is spontaneous. E° values are not multiplied by stoichiometric coefficients." },
      { label: "Nernst equation", body: "E(cell) = E°(cell) − (2.303RT/nF) log Q. At 298 K: E(cell) = E°(cell) − (0.059/n) log Q. For an electrode Mⁿ⁺ + ne⁻ → M: E = E° + (0.059/n) log[Mⁿ⁺]." },
      { label: "Reaction quotient", body: "For Zn + Cu²⁺ → Zn²⁺ + Cu, Q = [Zn²⁺]/[Cu²⁺]. Pure solids and liquids are left out. Raising [Zn²⁺] lowers the EMF; raising [Cu²⁺] raises it." },
    ],
  },
  {
    kind: "concepts",
    title: "Gibbs energy and equilibrium",
    items: [
      { label: "Gibbs energy", body: "ΔG = −nFE(cell) and ΔG° = −nFE°(cell). F = 96500 C mol⁻¹ and n is the number of electrons transferred in the balanced equation. A spontaneous cell has E > 0 and ΔG < 0." },
      { label: "Equilibrium constant", body: "ΔG° = −2.303RT log Kc, so E°(cell) = (0.059/n) log Kc at 298 K. At equilibrium E(cell) = 0 and ΔG = 0: the cell is 'dead'." },
      { label: "Concentration cell", body: "Both electrodes are the same material in solutions of different concentration, so E° = 0 and the EMF comes only from the Nernst term. The more dilute side is the anode." },
    ],
  },
  {
    kind: "concepts",
    title: "Conductance of electrolytic solutions",
    items: [
      { label: "Resistance and conductance", body: "R = ρ(l/A). Conductance G = 1/R, in siemens (S = Ω⁻¹)." },
      { label: "Conductivity κ", body: "κ = 1/ρ = G × (l/A) = G × G*, where G* = l/A is the cell constant (cm⁻¹ or m⁻¹). Unit: S m⁻¹ or S cm⁻¹. The cell constant is found with a standard KCl solution of known κ." },
      { label: "Molar conductivity Λm", body: "Λm = κ/c. With κ in S cm⁻¹ and c in mol L⁻¹: Λm = κ × 1000/c, in S cm² mol⁻¹. In SI units S m² mol⁻¹ (1 S m² mol⁻¹ = 10⁴ S cm² mol⁻¹)." },
      { label: "Effect of dilution", body: "Conductivity κ always decreases on dilution (fewer ions per unit volume). Molar conductivity Λm increases on dilution (more dissociation for weak electrolytes, weaker inter-ionic attraction for strong ones)." },
      { label: "Alternating current", body: "AC is used to measure conductance so that electrolysis does not change the composition of the solution." },
    ],
  },
  {
    kind: "concepts",
    title: "Kohlrausch's law and weak electrolytes",
    items: [
      { label: "Strong electrolytes", body: "Λm = Λ°m − A√c (Debye–Hückel–Onsager equation). A plot of Λm against √c is a straight line and extrapolating to c = 0 gives Λ°m." },
      { label: "Weak electrolytes", body: "Λm rises very sharply at low concentration, so Λ°m cannot be found by extrapolation. Use Kohlrausch's law instead." },
      { label: "Kohlrausch's law", body: "At infinite dilution each ion contributes independently: Λ°m = ν₊λ°₊ + ν₋λ°₋. Example: Λ°m(CH₃COOH) = Λ°m(CH₃COONa) + Λ°m(HCl) − Λ°m(NaCl)." },
      { label: "Degree of dissociation", body: "α = Λm/Λ°m, and Ka = cα²/(1 − α) = cΛm²/[Λ°m(Λ°m − Λm)]." },
    ],
  },
  {
    kind: "concepts",
    title: "Electrolysis and Faraday's laws",
    items: [
      { label: "First law", body: "Mass deposited m = Z × I × t = Z × Q, proportional to the charge passed. Z is the electrochemical equivalent." },
      { label: "Second law", body: "For the same charge, masses of different substances deposited are proportional to their equivalent masses (M/n). m = (M/nF) × I × t." },
      { label: "Charge of a mole of electrons", body: "1 F = 96500 C mol⁻¹. Q = I × t. Cu²⁺ needs 2 F per mole, Al³⁺ needs 3 F per mole, Ag⁺ needs 1 F per mole." },
      { label: "Products of electrolysis", body: "Molten NaCl: Na at the cathode, Cl₂ at the anode. Aqueous NaCl (inert electrodes): H₂ at the cathode, Cl₂ at the anode, NaOH left in solution. Aqueous CuSO₄ (Pt): Cu at the cathode, O₂ at the anode. Dilute H₂SO₄ (Pt): H₂ and O₂." },
      { label: "Rule of thumb", body: "At the cathode the species with the higher (less negative) reduction potential is reduced; at the anode the species with the lower reduction potential is oxidised. Overpotential explains why Cl⁻ is oxidised in preference to water in aqueous NaCl." },
    ],
  },
  {
    kind: "table",
    title: "Batteries and fuel cells",
    head: ["Cell", "Anode", "Cathode", "Electrolyte and notes"],
    rows: [
      ["Dry cell (Leclanché)", "Zinc container", "Graphite rod with MnO₂ + C", "NH₄Cl + ZnCl₂ paste. About 1.5 V. Primary cell, not rechargeable."],
      ["Mercury cell", "Zn–Hg amalgam", "HgO + C", "KOH + ZnO paste. Constant 1.35 V because no ions are consumed. Primary cell."],
      ["Lead storage battery", "Lead (Pb)", "Lead dioxide (PbO₂) on a grid", "About 38% H₂SO₄. About 2 V per cell. Secondary cell: discharge Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O."],
      ["Ni–Cd cell", "Cadmium", "NiO(OH) (Ni(OH)₃)", "KOH. About 1.4 V. Secondary cell, longer life than lead storage."],
      ["H₂–O₂ fuel cell", "H₂ on porous carbon with catalyst", "O₂ on porous carbon with catalyst", "Hot aqueous KOH. Anode: 2H₂ + 4OH⁻ → 4H₂O + 4e⁻. Cathode: O₂ + 2H₂O + 4e⁻ → 4OH⁻. Overall 2H₂ + O₂ → 2H₂O. Efficiency about 70%, non-polluting."],
    ],
    note: "Fuel cells convert the energy of fuel combustion directly into electricity without the Carnot limit, so they are more efficient than thermal power plants.",
  },
  {
    kind: "concepts",
    title: "Corrosion",
    items: [
      { label: "Rusting as an electrochemical process", body: "Anode: Fe(s) → Fe²⁺ + 2e⁻ (E° = −0.44 V). Cathode: O₂ + 4H⁺ + 4e⁻ → 2H₂O (E° = +1.23 V). Fe²⁺ is further oxidised by O₂ and water to rust, Fe₂O₃·xH₂O." },
      { label: "Prevention", body: "Barrier coatings (paint, grease, plastic), galvanisation (zinc coating), electroplating, cathodic protection by a sacrificial anode (Mg or Zn connected to the iron)." },
      { label: "Why zinc works", body: "Zinc has a lower reduction potential than iron, so it is oxidised first and protects iron even when the coating is scratched. Tin protects only while the coating is intact, because Sn has a higher E° than Fe." },
    ],
  },
  {
    kind: "table",
    title: "Electrochemical series (E° in volts, reduction)",
    head: ["Half-reaction", "E° (V)"],
    rows: [
      ["F₂ + 2e⁻ → 2F⁻", "+2.87"],
      ["Cl₂ + 2e⁻ → 2Cl⁻", "+1.36"],
      ["Ag⁺ + e⁻ → Ag", "+0.80"],
      ["Cu²⁺ + 2e⁻ → Cu", "+0.34"],
      ["2H⁺ + 2e⁻ → H₂ (SHE)", "0.00"],
      ["Ni²⁺ + 2e⁻ → Ni", "−0.25"],
      ["Fe²⁺ + 2e⁻ → Fe", "−0.44"],
      ["Zn²⁺ + 2e⁻ → Zn", "−0.76"],
      ["Al³⁺ + 3e⁻ → Al", "−1.66"],
      ["Mg²⁺ + 2e⁻ → Mg", "−2.36"],
      ["Na⁺ + e⁻ → Na", "−2.71"],
      ["Li⁺ + e⁻ → Li", "−3.05"],
    ],
    note: "Higher in the table means a stronger oxidising agent on the left. A metal displaces any metal below it in aqueous solution.",
  },
  {
    kind: "mistakes",
    title: "Common mistakes",
    items: [
      { label: "Sign of E°cell", body: "Always E°(cathode) − E°(anode), using reduction potentials for both. Do not change the sign of E° when you multiply a half-reaction by a coefficient." },
      { label: "Value of n", body: "n is the number of electrons in the balanced cell reaction, such as 2 for Zn + Cu²⁺ and 6 for 2Al + 3Cu²⁺. It is not the charge of one ion unless the equation says so." },
      { label: "Units of F", body: "Use F = 96500 C mol⁻¹ with ΔG in J mol⁻¹, then divide by 1000 for kJ mol⁻¹." },
      { label: "κ and Λm units", body: "Λm = κ × 1000/c needs κ in S cm⁻¹ and c in mol L⁻¹. If κ is in S m⁻¹, use Λm = κ/c with c in mol m⁻³." },
      { label: "Dilution", body: "κ falls and Λm rises. Do not say both change in the same direction." },
      { label: "Salt bridge", body: "It does not carry electrons. It carries ions only." },
    ],
  },
];

const card = (id: string, tag: string, front: string, back: string): ChemCard => ({ id, tag, front, back });

const cards: ChemCard[] = [
  card("en-c1", "Galvanic cells", "Galvanic cell: anode and cathode", "Anode: oxidation, negative. Cathode: reduction, positive.\n\nElectrons flow anode → cathode in the external circuit.\nExample: Zn | Zn²⁺ || Cu²⁺ | Cu."),
  card("en-c2", "Galvanic cells", "Function of a salt bridge", "Completes the circuit, maintains electrical neutrality of both solutions and minimises the liquid junction potential.\n\nUse KCl, KNO₃ or NH₄NO₃. Avoid KCl with Ag⁺."),
  card("en-c3", "Electrode potential", "Standard hydrogen electrode", "Pt | H₂(1 bar) | H⁺(1 M), at 298 K.\n\nBy definition E° = 0.00 V. It is the reference for all electrode potentials."),
  card("en-c4", "Electrode potential", "EMF of a cell", "E°cell = E°cathode − E°anode\n\nBoth are reduction potentials.\nE°cell > 0 means the reaction is spontaneous.\nE° is an intensive property: do not multiply it by coefficients."),
  card("en-c5", "Nernst equation", "Nernst equation for a cell", "E = E° − (2.303RT/nF) log Q\nAt 298 K: E = E° − (0.059/n) log Q\n\nQ = [products]/[reactants] (solids omitted)\nn: electrons transferred."),
  card("en-c6", "Nernst equation", "Nernst equation for one electrode Mⁿ⁺/M", "E = E° + (0.059/n) log [Mⁿ⁺]\n\nAt 298 K. Lower [Mⁿ⁺] gives a lower electrode potential."),
  card("en-c7", "Gibbs energy", "Relation between ΔG° and E°", "ΔG° = −nFE°cell\n\nF = 96500 C mol⁻¹\nUnit: J mol⁻¹ (divide by 1000 for kJ mol⁻¹)\nSpontaneous: E° > 0, ΔG° < 0."),
  card("en-c8", "Gibbs energy", "Equilibrium constant from E°", "log Kc = nE°cell/0.059 (298 K)\n\nFrom ΔG° = −2.303RT log Kc = −nFE°.\nAt equilibrium Ecell = 0 and ΔG = 0."),
  card("en-c9", "Gibbs energy", "Concentration cell", "Same electrode material, different concentrations.\n\nE°cell = 0, so E = (0.059/n) log(c_cathode/c_anode).\nThe dilute solution is the anode."),
  card("en-c10", "Conductance", "Conductivity κ", "κ = 1/ρ = G × G*\n\nG* = l/A (cell constant)\nUnit: S m⁻¹ or S cm⁻¹\nκ decreases on dilution."),
  card("en-c11", "Conductance", "Molar conductivity Λm", "Λm = κ/c\nΛm (S cm² mol⁻¹) = κ (S cm⁻¹) × 1000 / c (mol L⁻¹)\n\nSI unit: S m² mol⁻¹. 1 S m² mol⁻¹ = 10⁴ S cm² mol⁻¹.\nΛm increases on dilution."),
  card("en-c12", "Conductance", "Cell constant", "G* = l/A = κ × R\n\nFound by measuring the resistance R of a standard KCl solution of known κ.\nUnit: cm⁻¹ or m⁻¹."),
  card("en-c13", "Kohlrausch's law", "Statement of Kohlrausch's law", "At infinite dilution, the limiting molar conductivity of an electrolyte is the sum of the limiting molar conductivities of its cation and anion.\n\nΛ°m = ν₊λ°₊ + ν₋λ°₋"),
  card("en-c14", "Kohlrausch's law", "Λ°m of acetic acid", "Λ°m(CH₃COOH) = Λ°m(CH₃COONa) + Λ°m(HCl) − Λ°m(NaCl)\n\nUsed because weak electrolytes cannot be extrapolated to zero concentration."),
  card("en-c15", "Kohlrausch's law", "Degree of dissociation and Ka", "α = Λm/Λ°m\nKa = cα²/(1 − α)\n\nValid for a weak electrolyte."),
  card("en-c16", "Electrolysis", "Faraday's laws of electrolysis", "First: m ∝ Q, m = ZIt.\nSecond: for the same Q, m ∝ M/n (equivalent mass).\n\nm = (M/nF) × I × t, 1 F = 96500 C mol⁻¹."),
  card("en-c17", "Electrolysis", "Products of electrolysis of aqueous NaCl", "Cathode: H₂\nAnode: Cl₂\nSolution: NaOH\n\nCl⁻ is oxidised in preference to water because of the overpotential of O₂."),
  card("en-c18", "Batteries", "Lead storage battery reaction", "Discharge: Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O\n\nAnode: Pb. Cathode: PbO₂. About 2 V per cell.\nH₂SO₄ is consumed and its density falls. Charging reverses the reaction."),
  card("en-c19", "Batteries", "Mercury cell", "Anode: Zn–Hg. Cathode: HgO + C. Electrolyte: KOH + ZnO.\nZn(Hg) + HgO → ZnO + Hg\n\nConstant 1.35 V because no ion concentration changes."),
  card("en-c20", "Batteries", "H₂–O₂ fuel cell", "Anode: 2H₂ + 4OH⁻ → 4H₂O + 4e⁻\nCathode: O₂ + 2H₂O + 4e⁻ → 4OH⁻\nOverall: 2H₂ + O₂ → 2H₂O\n\nEfficiency about 70%. Pollution free."),
  card("en-c21", "Corrosion", "Rusting of iron", "Anode: Fe → Fe²⁺ + 2e⁻\nCathode: O₂ + 4H⁺ + 4e⁻ → 2H₂O\nRust: Fe₂O₃·xH₂O\n\nNeeds oxygen and moisture."),
  card("en-c22", "Corrosion", "Prevention of corrosion", "Paint, grease, plastic coating; galvanisation with zinc; electroplating; sacrificial anode of Mg or Zn."),
];

const concept: ChemConceptQ[] = [
  { id: "en-s1", tag: "Kohlrausch's law", level: 1, q: "State Kohlrausch's law of independent migration of ions.", groups: [["infinite dilution", "limiting"], ["sum"], ["cation", "anion", "ions", "ion"]],
    model: "At infinite dilution (limiting molar conductivity), the molar conductivity of an electrolyte is the sum of the contributions of its cation and anion, each ion contributing independently of the other ion present.", hint: "Think about Λ°m and what it is built from." },
  { id: "en-s2", tag: "Conductance", level: 2, q: "Why does the molar conductivity of a weak electrolyte rise very sharply on dilution, but that of a strong electrolyte only slightly?", groups: [["attraction", "interaction"], ["dissociation", "ionisation", "ionization"]],
    model: "A strong electrolyte is fully ionised, so dilution only reduces inter-ionic attractions and Λm rises slowly. In a weak electrolyte dilution greatly increases the degree of dissociation, giving many more ions, so Λm rises sharply.", hint: "Compare what changes with dilution in each case: the number of ions or the forces between them." },
  { id: "en-s3", tag: "Conductance", level: 2, q: "Why is alternating current used, and not direct current, to measure the conductivity of an electrolytic solution?", groups: [["alternating"], ["electrolysis", "decompos", "change in composition", "concentration", "products"]],
    model: "Alternating current is used because direct current would cause electrolysis and change the composition (concentration) of the solution, giving a wrong reading.", hint: "What would a direct current do to the solution?" },
  { id: "en-s4", tag: "Electrode potential", level: 1, q: "Describe the standard hydrogen electrode and give its potential.", groups: [["platinum"], ["1 bar", "1 atm", "one bar"], ["1 m", "1 mol", "unit concentration", "one molar"], ["zero", "0 v", "0.00"]],
    model: "A platinum electrode coated with platinum black dipped in a solution of 1 M H⁺ with H₂ gas bubbled at 1 bar and 298 K. Its potential is taken as zero.", hint: "Give the electrode material, the gas pressure, the H⁺ concentration and the assigned value." },
  { id: "en-s5", tag: "Galvanic cells", level: 1, q: "What are the functions of a salt bridge?", groups: [["completes the circuit", "complete the circuit", "electrical neutrality", "electrically neutral", "neutral"], ["liquid junction", "junction potential", "ions"]],
    model: "It completes the circuit by allowing ions to migrate between the half-cells, keeps each solution electrically neutral, and minimises the liquid junction potential.", hint: "It carries ions, not electrons. What would happen to the charge in each beaker without it?" },
  { id: "en-s6", tag: "Electrolysis", level: 1, q: "State Faraday's first law of electrolysis.", groups: [["mass", "amount"], ["proportional"], ["quantity of electricity", "charge", "current"]],
    model: "The mass of a substance deposited or liberated at an electrode is directly proportional to the quantity of electricity (charge) passed through the electrolyte.", hint: "Relate mass and charge." },
  { id: "en-s7", tag: "Batteries", level: 2, q: "Why does a mercury cell give a constant potential throughout its life?", groups: [["not change", "does not change", "constant", "remains"], ["electrolyte"], ["composition", "concentration"]],
    model: "The overall reaction Zn(Hg) + HgO → ZnO + Hg involves no ions in solution, so the composition of the electrolyte does not change during use and the potential stays constant at 1.35 V.", hint: "Look at the overall cell reaction. Are any ions produced or consumed?" },
  { id: "en-s8", tag: "Corrosion", level: 2, q: "Why does galvanisation protect iron even when the zinc coating is scratched?", groups: [["zinc"], ["more reactive", "higher reactivity", "lower reduction potential", "more electropositive", "sacrificial", "oxidised first", "oxidized first"], ["anode"]],
    model: "Zinc is more reactive than iron (lower reduction potential), so it acts as the sacrificial anode and is oxidised in preference to iron, protecting the iron cathode even where the coating is broken.", hint: "Compare E° of Zn and Fe and decide which one is the anode." },
  { id: "en-s9", tag: "Conductance", level: 1, q: "Define molar conductivity.", groups: [["one mole", "1 mole", "1 mol"], ["conductance", "conductivity"]],
    model: "Molar conductivity (Λm) is the conductance of a volume of solution containing one mole of the electrolyte kept between two electrodes at unit distance apart; Λm = κ/c, in S m² mol⁻¹.", hint: "Relate conductivity to the concentration of the solution." },
];

const num = (id: string, tag: string, level: ChemLevel, text: string, formulaOptions: string[], formulaAnswer: number, ans: AnsSpec, ansShow: string, steps: string[], hint: string): ChemNumQ =>
  ({ id, tag, level, text, formulaOptions, formulaAnswer, ans, ansShow, steps, hint });

const CONST_NOTE = "Use F = 96500 C mol⁻¹ and 2.303RT/F = 0.059 V at 298 K.";
const V: AnsSpec["dim"] = [2, 1, -3, -1, 0, 0, 0];
const KJMOL: AnsSpec["dim"] = [2, 1, -2, 0, 0, -1, 0];
const SCM2MOL: AnsSpec["dim"] = [0, -1, 3, 2, 0, -1, 0];
const NONE: AnsSpec["dim"] = [0, 0, 0, 0, 0, 0, 0];

const numerical: ChemNumQ[] = [
  num("en-n1", "Electrode potential", 1, "Calculate E°cell for the cell Zn | Zn²⁺ || Cu²⁺ | Cu. E°(Zn²⁺/Zn) = −0.76 V and E°(Cu²⁺/Cu) = +0.34 V.",
    ["$E^\\circ_{cell}=E^\\circ_{cathode}-E^\\circ_{anode}$", "$E^\\circ_{cell}=E^\\circ_{anode}-E^\\circ_{cathode}$", "$E^\\circ_{cell}=E^\\circ_{cathode}+E^\\circ_{anode}$", "$E^\\circ_{cell}=2\\,(E^\\circ_{cathode}-E^\\circ_{anode})$"], 0,
    { value: 1.10, dim: V, unit: "V", tol: 0.01, needUnit: true },
    "$E^\\circ_{cell}=1.10\\ \\text{V}$",
    ["Zn is oxidised (anode) and Cu²⁺ is reduced (cathode).", "E°cell = 0.34 − (−0.76)", "E°cell = 1.10 V"], "Cathode minus anode, both as reduction potentials."),
  num("en-n2", "Gibbs energy", 1, "Calculate ΔG° in kJ mol⁻¹ for the Daniell cell reaction Zn + Cu²⁺ → Zn²⁺ + Cu with E°cell = 1.10 V. (" + CONST_NOTE + ")",
    ["$\\Delta G^\\circ=-nFE^\\circ_{cell}$", "$\\Delta G^\\circ=+nFE^\\circ_{cell}$", "$\\Delta G^\\circ=-\\frac{E^\\circ_{cell}}{nF}$", "$\\Delta G^\\circ=-FE^\\circ_{cell}$"], 0,
    { value: -212300, dim: KJMOL, unit: "kJ mol^-1", tol: 0.01, needUnit: true },
    "$\\Delta G^\\circ=-212.3\\ \\text{kJ mol}^{-1}$",
    ["Zn → Zn²⁺ + 2e⁻, so n = 2.", "ΔG° = −2 × 96500 C mol⁻¹ × 1.10 V = −212300 J mol⁻¹", "ΔG° = −212.3 kJ mol⁻¹ (negative: spontaneous)"], "Find n from the half-reactions first."),
  num("en-n3", "Nernst equation", 2, "Calculate the EMF of the cell Zn | Zn²⁺ (0.1 M) || Cu²⁺ (0.01 M) | Cu at 298 K. E°cell = 1.10 V. (" + CONST_NOTE + ")",
    ["$E=E^\\circ-\\frac{0.059}{n}\\log\\frac{[\\text{Zn}^{2+}]}{[\\text{Cu}^{2+}]}$", "$E=E^\\circ-\\frac{0.059}{n}\\log\\frac{[\\text{Cu}^{2+}]}{[\\text{Zn}^{2+}]}$", "$E=E^\\circ-0.059\\log\\frac{[\\text{Zn}^{2+}]}{[\\text{Cu}^{2+}]}$", "$E=E^\\circ+\\frac{0.059}{n}\\log\\frac{[\\text{Zn}^{2+}]}{[\\text{Cu}^{2+}]}$"], 0,
    { value: 1.0705, dim: V, unit: "V", tol: 0.01, needUnit: true },
    "$E\\approx 1.07\\ \\text{V}$",
    ["Q = [Zn²⁺]/[Cu²⁺] = 0.1/0.01 = 10 and n = 2.", "E = 1.10 − (0.059/2) log 10", "E = 1.10 − 0.0295 = 1.0705 V ≈ 1.07 V"], "Write Q for the cell reaction, then use n = 2."),
  num("en-n4", "Gibbs energy", 2, "Calculate log Kc for a cell reaction with n = 2 and E°cell = 0.30 V at 298 K. (" + CONST_NOTE + ")",
    ["$\\log K_c=\\frac{nE^\\circ_{cell}}{0.059}$", "$\\log K_c=\\frac{0.059}{nE^\\circ_{cell}}$", "$\\log K_c=nFE^\\circ_{cell}$", "$\\log K_c=\\frac{E^\\circ_{cell}}{0.059}$"], 0,
    { value: 10.17, dim: NONE, unit: "", tol: 0.01, needUnit: false },
    "$\\log K_c\\approx 10.17$",
    ["At 298 K, E°cell = (0.059/n) log Kc.", "log Kc = (2 × 0.30)/0.059", "log Kc = 10.17, so Kc ≈ 1.5 × 10¹⁰"], "Rearrange E°cell = (0.059/n) log Kc."),
  num("en-n5", "Conductance", 1, "The conductivity of a 0.10 mol L⁻¹ solution of an electrolyte is 1.5 × 10⁻² S cm⁻¹. Calculate its molar conductivity in S cm² mol⁻¹.",
    ["$\\Lambda_m=\\frac{\\kappa\\times1000}{c}$", "$\\Lambda_m=\\kappa\\times c$", "$\\Lambda_m=\\frac{\\kappa}{1000\\,c}$", "$\\Lambda_m=\\frac{c}{\\kappa}$"], 0,
    { value: 0.015, dim: SCM2MOL, unit: "S cm^2 mol^-1", tol: 0.01, needUnit: true },
    "$\\Lambda_m=150\\ \\text{S cm}^2\\text{ mol}^{-1}$",
    ["Λm = κ × 1000 / c, with κ in S cm⁻¹ and c in mol L⁻¹.", "Λm = (1.5 × 10⁻² × 1000)/0.10", "Λm = 150 S cm² mol⁻¹"], "The factor 1000 converts mol L⁻¹ to mol cm⁻³."),
  num("en-n6", "Conductance", 2, "A conductivity cell filled with 0.10 mol L⁻¹ KCl (κ = 0.0129 S cm⁻¹) has a resistance of 100 Ω. Calculate the cell constant in cm⁻¹.",
    ["$G^*=\\kappa\\times R$", "$G^*=\\frac{\\kappa}{R}$", "$G^*=\\frac{R}{\\kappa}$", "$G^*=\\frac{1}{\\kappa R}$"], 0,
    { value: 129, dim: [-1, 0, 0, 0, 0, 0, 0], unit: "cm^-1", tol: 0.01, needUnit: true },
    "$G^*=1.29\\ \\text{cm}^{-1}$",
    ["κ = G × G* = G*/R, so G* = κ × R.", "G* = 0.0129 S cm⁻¹ × 100 Ω", "G* = 1.29 cm⁻¹"], "κ = (1/R) × (l/A)."),
  num("en-n7", "Electrolysis", 2, "Calculate the mass of copper deposited when a current of 2.0 A is passed through CuSO₄ solution for 30 minutes. Molar mass of Cu = 63.5 g mol⁻¹. (" + CONST_NOTE + ")",
    ["$m=\\frac{M\\,I\\,t}{nF}$", "$m=\\frac{n\\,M\\,I\\,t}{F}$", "$m=\\frac{M\\,F}{n\\,I\\,t}$", "$m=\\frac{M\\,I\\,t}{F}$"], 0,
    { value: 1.1845e-3, dim: [0, 1, 0, 0, 0, 0, 0], unit: "g", tol: 0.01, needUnit: true },
    "$m\\approx 1.18\\ \\text{g}$",
    ["Q = I t = 2.0 A × 1800 s = 3600 C. Cu²⁺ + 2e⁻ → Cu, so n = 2.", "m = (63.5 × 3600)/(2 × 96500)", "m = 1.18 g"], "Convert minutes to seconds first."),
  num("en-n8", "Kohlrausch's law", 2, "Λ°m values (S cm² mol⁻¹): HCl = 426, NaCl = 126, CH₃COONa = 91. Calculate Λ°m of acetic acid in S cm² mol⁻¹.",
    ["$\\Lambda^\\circ_m(\\text{CH}_3\\text{COOH})=\\Lambda^\\circ_m(\\text{CH}_3\\text{COONa})+\\Lambda^\\circ_m(\\text{HCl})-\\Lambda^\\circ_m(\\text{NaCl})$", "$\\Lambda^\\circ_m(\\text{CH}_3\\text{COOH})=\\Lambda^\\circ_m(\\text{CH}_3\\text{COONa})+\\Lambda^\\circ_m(\\text{NaCl})-\\Lambda^\\circ_m(\\text{HCl})$", "$\\Lambda^\\circ_m(\\text{CH}_3\\text{COOH})=\\Lambda^\\circ_m(\\text{HCl})+\\Lambda^\\circ_m(\\text{NaCl})-\\Lambda^\\circ_m(\\text{CH}_3\\text{COONa})$", "$\\Lambda^\\circ_m(\\text{CH}_3\\text{COOH})=\\Lambda^\\circ_m(\\text{HCl})+\\Lambda^\\circ_m(\\text{NaCl})+\\Lambda^\\circ_m(\\text{CH}_3\\text{COONa})$"], 0,
    { value: 0.0391, dim: SCM2MOL, unit: "S cm^2 mol^-1", tol: 0.01, needUnit: true },
    "$\\Lambda^\\circ_m=391\\ \\text{S cm}^2\\text{ mol}^{-1}$",
    ["CH₃COOH = CH₃COO⁻ + H⁺: take λ°(CH₃COO⁻) from CH₃COONa and λ°(H⁺) from HCl, and remove Na⁺ and Cl⁻ using NaCl.", "Λ° = 91 + 426 − 126", "Λ° = 391 S cm² mol⁻¹"], "Build CH₃COOH from the three given salts."),
  num("en-n9", "Kohlrausch's law", 2, "For a weak acid HA, Λm = 39.1 S cm² mol⁻¹ at a given concentration and Λ°m = 391 S cm² mol⁻¹. Calculate the degree of dissociation.",
    ["$\\alpha=\\frac{\\Lambda_m}{\\Lambda^\\circ_m}$", "$\\alpha=\\frac{\\Lambda^\\circ_m}{\\Lambda_m}$", "$\\alpha=\\Lambda^\\circ_m-\\Lambda_m$", "$\\alpha=\\frac{\\Lambda_m}{\\Lambda^\\circ_m-\\Lambda_m}$"], 0,
    { value: 0.10, dim: NONE, unit: "", tol: 0.01, needUnit: false },
    "$\\alpha=0.10$",
    ["α = Λm/Λ°m", "α = 39.1/391", "α = 0.10 (10% dissociated)"], "The fraction of molecules that have dissociated."),
  num("en-n10", "Electrolysis", 3, "How long must a current of 0.50 A be passed through AgNO₃ solution to deposit 1.08 g of silver? Molar mass of Ag = 108 g mol⁻¹. (" + CONST_NOTE + ")",
    ["$t=\\frac{m\\,n\\,F}{M\\,I}$", "$t=\\frac{M\\,I}{m\\,n\\,F}$", "$t=\\frac{m\\,F}{n\\,M\\,I}$", "$t=\\frac{m\\,M}{n\\,F\\,I}$"], 0,
    { value: 1930, dim: [0, 0, 1, 0, 0, 0, 0], unit: "s", tol: 0.01, needUnit: true },
    "$t=1930\\ \\text{s}\\approx 32.2\\ \\text{min}$",
    ["Moles of Ag = 1.08/108 = 0.010 mol; Ag⁺ + e⁻ → Ag, so n = 1.", "Charge Q = 0.010 × 96500 = 965 C", "t = Q/I = 965/0.50 = 1930 s ≈ 32.2 min"], "Find the charge first, then divide by the current."),
  num("en-n11", "Nernst equation", 3, "Calculate the electrode potential of Cu²⁺ (0.010 M) | Cu at 298 K. E°(Cu²⁺/Cu) = +0.34 V. (" + CONST_NOTE + ")",
    ["$E=E^\\circ+\\frac{0.059}{n}\\log[\\text{Cu}^{2+}]$", "$E=E^\\circ-\\frac{0.059}{n}\\log[\\text{Cu}^{2+}]$", "$E=E^\\circ+0.059\\log[\\text{Cu}^{2+}]$", "$E=E^\\circ\\times\\frac{0.059}{n}$"], 0,
    { value: 0.281, dim: V, unit: "V", tol: 0.01, needUnit: true },
    "$E=0.281\\ \\text{V}$",
    ["Cu²⁺ + 2e⁻ → Cu, so n = 2 and Q = 1/[Cu²⁺].", "E = 0.34 + (0.059/2) log(0.010)", "E = 0.34 − 0.059 = 0.281 V"], "Lower concentration of the oxidised form lowers the potential."),
  num("en-n12", "Electrolysis", 1, "How many coulombs are needed to deposit 2.7 g of aluminium from Al³⁺? Molar mass of Al = 27 g mol⁻¹. (" + CONST_NOTE + ")",
    ["$Q=\\frac{m}{M}\\times n\\times F$", "$Q=\\frac{M}{m}\\times n\\times F$", "$Q=\\frac{m}{M}\\times F$", "$Q=\\frac{m\\,M}{n\\,F}$"], 0,
    { value: 28950, dim: [0, 0, 1, 1, 0, 0, 0], unit: "C", tol: 0.01, needUnit: true },
    "$Q=28950\\ \\text{C}$",
    ["Moles of Al = 2.7/27 = 0.10 mol; Al³⁺ + 3e⁻ → Al, so n = 3.", "Moles of electrons = 0.10 × 3 = 0.30 mol", "Q = 0.30 × 96500 = 28950 C"], "Three faradays are needed per mole of Al."),
];

const questions: ChemQuestion[] = [
  q("en-m1", "Galvanic cells", 1, "In a galvanic cell, oxidation takes place at the:", ["anode, which is the negative electrode", "cathode, which is the positive electrode", "anode, which is the positive electrode", "cathode, which is the negative electrode"], 0, "Oxidation is always at the anode. In a galvanic cell the anode is negative because it releases electrons.", "AN OX."),
  q("en-m2", "Galvanic cells", 1, "Which is the correct cell notation for the Daniell cell?", ["Zn(s) | Zn²⁺(aq) || Cu²⁺(aq) | Cu(s)", "Cu(s) | Cu²⁺(aq) || Zn²⁺(aq) | Zn(s)", "Zn²⁺(aq) | Zn(s) || Cu(s) | Cu²⁺(aq)", "Zn(s) || Zn²⁺(aq) | Cu²⁺(aq) || Cu(s)"], 0, "The anode (oxidation) is written on the left, the cathode on the right, with || for the salt bridge.", "Anode on the left."),
  q("en-m3", "Electrode potential", 1, "E°(Zn²⁺/Zn) = −0.76 V and E°(Ag⁺/Ag) = +0.80 V. E°cell of the Zn–Ag cell is:", ["1.56 V", "0.04 V", "−1.56 V", "0.84 V"], 0, "E°cell = 0.80 − (−0.76) = 1.56 V. Silver is the cathode and zinc the anode.", "Cathode minus anode."),
  q("en-m4", "Electrode potential", 1, "The standard electrode potential of the standard hydrogen electrode is:", ["0.00 V", "+1.00 V", "−1.00 V", "+0.34 V"], 0, "By convention E°(SHE) = 0.00 V, so all other potentials are measured relative to it.", "It is the reference."),
  q("en-m5", "Electrochemical series", 2, "Which metal can displace copper from CuSO₄ solution? (E°: Cu²⁺/Cu = +0.34 V, Zn²⁺/Zn = −0.76 V, Ag⁺/Ag = +0.80 V, Hg²⁺/Hg = +0.85 V, Au³⁺/Au = +1.50 V)", ["Zn", "Ag", "Hg", "Au"], 0, "A metal displaces another only if its E° is lower. Only Zn (−0.76 V) is lower than Cu (+0.34 V).", "Compare E° values."),
  q("en-m6", "Nernst equation", 2, "When [Cu²⁺] is decreased from 1 M to 0.01 M, the electrode potential of Cu²⁺/Cu at 298 K:", ["decreases by 0.059 V", "increases by 0.059 V", "decreases by 0.118 V", "does not change"], 0, "E = E° + (0.059/2) log[Cu²⁺]. log 0.01 = −2, so E falls by 0.059 V.", "Use E = E° + (0.059/n) log[Mⁿ⁺]."),
  q("en-m7", "Gibbs energy", 2, "A galvanic cell has n = 2 and E°cell = +0.50 V. ΔG° is:", ["−96.5 kJ mol⁻¹", "+96.5 kJ mol⁻¹", "−48.25 kJ mol⁻¹", "−193 kJ mol⁻¹"], 0, "ΔG° = −nFE° = −2 × 96500 × 0.50 = −96500 J mol⁻¹ = −96.5 kJ mol⁻¹.", "ΔG° = −nFE°."),
  q("en-m8", "Gibbs energy", 2, "When a galvanic cell reaches equilibrium:", ["Ecell = 0 and ΔG = 0", "Ecell = E°cell", "Ecell = 0 and ΔG is positive", "ΔG° = 0 for every cell"], 0, "At equilibrium Q = K, so E(cell) = 0 and ΔG = 0. The cell can do no more work.", "A dead cell has zero EMF."),
  q("en-m9", "Conductance", 1, "The SI unit of conductivity κ is:", ["S m⁻¹", "S m² mol⁻¹", "Ω m", "S m"], 0, "κ = 1/ρ, and ρ is in Ω m, so κ is in Ω⁻¹ m⁻¹ = S m⁻¹. S m² mol⁻¹ is the unit of molar conductivity.", "Reciprocal of resistivity."),
  q("en-m10", "Conductance", 2, "On diluting a solution of an electrolyte:", ["κ decreases and Λm increases", "κ increases and Λm decreases", "both κ and Λm increase", "both κ and Λm decrease"], 0, "Fewer ions per unit volume lower κ, but each mole of electrolyte conducts better, so Λm rises.", "Per unit volume or per mole?"),
  q("en-m11", "Kohlrausch's law", 2, "Λm varies linearly with √c (Λm = Λ°m − A√c) for:", ["strong electrolytes", "weak electrolytes", "both strong and weak electrolytes", "non-electrolytes"], 0, "The Debye–Hückel–Onsager equation holds for strong electrolytes. Weak electrolytes show a steep, non-linear rise at low concentration.", "Which electrolyte is fully ionised?"),
  q("en-m12", "Electrolysis", 1, "The charge carried by one mole of electrons is approximately:", ["96500 C", "9650 C", "1.6 × 10⁻¹⁹ C", "6.02 × 10²³ C"], 0, "1 faraday = 96500 C mol⁻¹. 1.6 × 10⁻¹⁹ C is the charge of one electron.", "It is the faraday."),
  q("en-m13", "Electrolysis", 2, "On electrolysis of aqueous NaCl with inert electrodes, the products at the cathode and anode are:", ["H₂ and Cl₂", "Na and Cl₂", "H₂ and O₂", "Na and O₂"], 0, "Water is reduced in preference to Na⁺ at the cathode (H₂), and Cl⁻ is oxidised at the anode because of the overpotential of O₂.", "Compare E° of Na⁺/Na and H₂O/H₂."),
  q("en-m14", "Batteries", 2, "During discharge of a lead storage battery, the density of the electrolyte:", ["decreases", "increases", "stays constant", "first increases then decreases"], 0, "H₂SO₄ is consumed and water is formed, so the electrolyte becomes less dense.", "Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O."),
  q("en-m15", "Batteries", 2, "In an H₂–O₂ fuel cell with an alkaline electrolyte, the cathode reaction is:", ["O₂ + 2H₂O + 4e⁻ → 4OH⁻", "2H₂ + 4OH⁻ → 4H₂O + 4e⁻", "O₂ + 4H⁺ + 4e⁻ → 2H₂O", "H₂ → 2H⁺ + 2e⁻"], 0, "Oxygen is reduced at the cathode. In the alkaline medium the product is OH⁻. The second option is the anode reaction.", "Reduction occurs at the cathode."),
  q("en-m16", "Corrosion", 2, "In the rusting of iron, the anodic reaction is:", ["Fe → Fe²⁺ + 2e⁻", "O₂ + 4H⁺ + 4e⁻ → 2H₂O", "Fe²⁺ → Fe³⁺ + e⁻", "2H⁺ + 2e⁻ → H₂"], 0, "Iron is oxidised at the anodic region. O₂ is reduced at the cathodic region.", "Oxidation at the anode."),
  q("en-m17", "Galvanic cells", 2, "Which salt bridge electrolyte is unsuitable for a cell containing Ag⁺ ions?", ["KCl", "KNO₃", "NH₄NO₃", "K₂SO₄ (dilute)"], 0, "Cl⁻ would precipitate AgCl and disturb the half-cell. KNO₃ and NH₄NO₃ are suitable.", "Which anion precipitates with Ag⁺?"),
  q("en-m18", "Kohlrausch's law", 2, "Λ°m of a weak electrolyte is determined by:", ["Kohlrausch's law, from Λ°m values of strong electrolytes", "extrapolating Λm against √c to zero", "measuring Λm at 1 M", "dividing κ by 1000"], 0, "The Λm–√c plot of a weak electrolyte is steep and cannot be extrapolated reliably, so Kohlrausch's law is used.", "Which method works when extrapolation fails?"),
];

const challenge: ChemQuestion[] = [
  ar("en-a1", 2, "Molar conductivity of a weak electrolyte rises very steeply at high dilution.", "The degree of dissociation of a weak electrolyte increases on dilution, giving more ions.", 0, "More ions per mole of electrolyte increase Λm greatly. R explains A.", "Think about what changes for a weak electrolyte on dilution."),
  ar("en-a2", 2, "KCl and KNO₃ are commonly used in salt bridges.", "K⁺ and Cl⁻ (or NO₃⁻) have nearly equal ionic mobilities.", 0, "Equal ionic mobilities keep the liquid junction potential very small, so R explains A.", "Why is a salt bridge made of ions that move at about the same speed?"),
  ar("en-a3", 2, "E°cell is not multiplied by the stoichiometric coefficients when a half-reaction is multiplied.", "Electrode potential is an intensive property.", 0, "E° is the energy per unit charge and does not depend on the amount of substance, so it is intensive. ΔG° is extensive and does change.", "Compare E° with ΔG° when the equation is doubled."),
  ar("en-a4", 2, "The conductivity of an electrolytic solution decreases on dilution.", "The number of ions per unit volume decreases on dilution.", 0, "κ depends on the number of ions per unit volume, which falls as the solution is diluted.", "κ is per unit volume."),
  q("en-a5", "Nernst equation", 3, "The EMF of the concentration cell Cu | Cu²⁺ (0.010 M) || Cu²⁺ (1.0 M) | Cu at 298 K is:", ["0.059 V", "0.118 V", "0.0295 V", "0 V"], 0, "E°cell = 0. E = (0.059/2) log(1.0/0.010) = 0.0295 × 2 = 0.059 V. The dilute side is the anode.", "E° = 0, so only the Nernst term remains.", undefined, true),
  q("en-a6", "Corrosion", 3, "Which coating protects iron from rusting even when the coating is scratched?", ["Zinc", "Tin", "Nickel", "Copper"], 0, "Zn (−0.76 V) is more easily oxidised than Fe (−0.44 V), so it acts as the sacrificial anode. Sn, Ni and Cu have higher E° than Fe and speed up corrosion of the exposed iron.", "Which metal has a lower E° than iron?", undefined, true),
  q("en-a7", "Electrolysis", 3, "The same current is passed for the same time through solutions of AgNO₃ and CuSO₄ in series. The ratio of the moles of Ag to Cu deposited is:", ["2 : 1", "1 : 2", "1 : 1", "1 : 3"], 0, "1 F deposits 1 mol of Ag but only 0.5 mol of Cu. So moles Ag : moles Cu = 2 : 1.", "Count the electrons needed per atom.", undefined, true),
];

const predict: ChemQuestion[] = [
  q("en-p1", "Electrochemical series", 1, "Predict the outcome: an iron nail is dipped in CuSO₄ solution. What happens?", ["Copper is deposited on the nail", "Iron is deposited on the nail", "Nothing happens", "Hydrogen gas is evolved"], 0, "E°(Fe²⁺/Fe) = −0.44 V is lower than E°(Cu²⁺/Cu) = +0.34 V, so Fe displaces Cu.", "Compare E° of Fe and Cu.", ["Fe (−0.44 V) is more reactive than Cu (+0.34 V).", "Fe + Cu²⁺ → Fe²⁺ + Cu, so copper deposits and the blue colour fades."]),
  q("en-p2", "Galvanic cells", 2, "Predict the outcome: as a Daniell cell keeps working, its EMF:", ["falls gradually towards zero", "rises steadily", "stays equal to E°", "becomes negative"], 0, "[Zn²⁺] increases and [Cu²⁺] decreases, so Q grows and E = E° − (0.059/2) log Q falls until Q = K and E = 0.", "How does Q change?", ["Zn²⁺ builds up and Cu²⁺ is used up, so Q increases.", "A larger Q lowers E, and at equilibrium E = 0."]),
  q("en-p3", "Electrolysis", 2, "Predict the outcome: aqueous CuSO₄ is electrolysed with platinum electrodes. The products are:", ["Cu at the cathode and O₂ at the anode", "H₂ at the cathode and O₂ at the anode", "Cu at the cathode and SO₂ at the anode", "H₂ at the cathode and Cl₂ at the anode"], 0, "Cu²⁺ (+0.34 V) is reduced in preference to water, and water is oxidised at the anode to O₂ because SO₄²⁻ is hard to oxidise.", "Which ion is easier to reduce, Cu²⁺ or water?", ["Cathode: Cu²⁺ + 2e⁻ → Cu (E° = +0.34 V, higher than water).", "Anode: 2H₂O → O₂ + 4H⁺ + 4e⁻ (sulfate is not oxidised)."]),
  q("en-p4", "Electrolysis", 1, "Predict the outcome: molten NaCl is electrolysed with inert electrodes. The products at the cathode and anode are:", ["Na and Cl₂", "H₂ and Cl₂", "Na and O₂", "H₂ and O₂"], 0, "There is no water, so Na⁺ is reduced to Na and Cl⁻ is oxidised to Cl₂.", "Which species are present in a melt?", ["Only Na⁺ and Cl⁻ are present.", "Cathode: Na⁺ + e⁻ → Na. Anode: 2Cl⁻ → Cl₂ + 2e⁻."]),
  q("en-p5", "Nernst equation", 2, "Predict the outcome: in the Zn–Cu cell, [Zn²⁺] is increased while [Cu²⁺] is kept constant. The EMF:", ["decreases", "increases", "stays the same", "becomes exactly E°"], 0, "Q = [Zn²⁺]/[Cu²⁺] increases, so −(0.059/2) log Q becomes more negative and E falls.", "How does Q change?", ["Q = [Zn²⁺]/[Cu²⁺] gets larger.", "E = E° − (0.059/2) log Q gets smaller."]),
  q("en-p6", "Conductance", 2, "Predict the outcome: a weak acid solution is diluted ten times. What happens to κ and Λm?", ["κ decreases and Λm increases", "κ increases and Λm increases", "κ decreases and Λm decreases", "κ and Λm are unchanged"], 0, "The solution has fewer ions per cm³, so κ falls. More dissociation per mole raises Λm.", "Think per unit volume and per mole.", ["κ depends on ions per unit volume, which falls on dilution.", "Λm = κ/c: κ falls less than c, so Λm rises."]),
  q("en-p7", "Electrolysis", 3, "Predict the outcome: 1 faraday of charge is passed through molten Al₂O₃. The mass of aluminium deposited is (Al = 27 g mol⁻¹):", ["9 g", "27 g", "13.5 g", "3 g"], 0, "Al³⁺ + 3e⁻ → Al. 3 F deposit 27 g, so 1 F deposits 27/3 = 9 g.", "Divide molar mass by n.", ["3 faradays are needed for 1 mol of Al.", "Mass for 1 F = 27/3 = 9 g."]),
];

export const content: ChemChapterContent = { sections, questions, cards, challenge, concept, numerical, predict };
