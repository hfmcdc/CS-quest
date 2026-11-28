import { chapterKit, concepts, mistakes, table } from "../helpers";
import type { BioChapterContent } from "../types";

const { q, x, ar, c } = chapterKit("biotechnology-and-its-applications");

export const content: BioChapterContent = {
  sections: [
    concepts("Human insulin and vaccine production", [
      ["Insulin", "Made of two short polypeptide chains, A and B, linked by disulphide bridges. In humans it is first made as a prohormone with an extra C peptide, which is removed on maturation."],
      ["Recombinant insulin", "Eli Lilly (1983) prepared the DNA sequences for chains A and B and introduced them into plasmids of E. coli. The chains were made separately, extracted and joined by disulphide bonds to form human insulin (Humulin). Earlier insulin was extracted from slaughtered cattle and pigs and could cause allergic reactions."],
      ["Recombinant vaccines", "Antigen genes can be cloned and expressed in a host to make a vaccine. The hepatitis B vaccine is made in yeast from the surface antigen gene. It is safe because it contains no live pathogen, and it can be produced in large amounts."],
    ]),
    concepts("Stem cell technology", [
      ["Stem cells", "Unspecialised cells that can renew themselves and differentiate into specialised cell types."],
      ["Kinds", "Embryonic stem cells come from the inner cell mass of the blastocyst and can form any cell type (pluripotent). Adult stem cells, for example in bone marrow, form a limited range of cells (multipotent). Induced pluripotent stem cells are adult cells reprogrammed to a pluripotent state."],
      ["Uses and issues", "Regenerative medicine, bone marrow transplant for leukaemia and skin grafts. The use of embryonic stem cells raises ethical questions because the embryo is destroyed."],
    ]),
    concepts("Gene therapy", [
      ["Meaning", "Insertion of a normal gene into a patient's cells to correct a gene defect that has been diagnosed in a child or embryo, so that the normal gene takes over the function of the non-functional one."],
      ["First case", "In 1990 a 4-year-old girl with adenosine deaminase (ADA) deficiency, which results from deletion of the ADA gene and cripples the immune system, was treated. Lymphocytes from her blood were grown in culture, a functional ADA cDNA was introduced with a retroviral vector, and the cells were returned to her."],
      ["Limitations", "These lymphocytes are not immortal, so periodic infusions are needed. A permanent cure would need the gene to be introduced into early embryonic cells."],
    ]),
    concepts("Genetically modified organisms and Bt crops", [
      ["GMOs", "Plants, bacteria, fungi and animals whose genes have been altered. Uses include crops tolerant to stress (cold, drought, salt, heat), pest-resistant crops that reduce chemical pesticides, reduced post-harvest losses, more efficient use of minerals, and enhanced nutrition (Golden Rice rich in vitamin A)."],
      ["Bt toxin", "Bacillus thuringiensis makes crystal (Cry) proteins during growth. The toxin is an inactive protoxin; in the alkaline gut of an insect the crystals dissolve and the toxin is activated. It binds to midgut epithelial cells and makes pores, so cells swell and burst and the insect dies."],
      ["Bt crops", "The cry genes were isolated and put into plants such as cotton. cryIAc and cryIIAb control cotton bollworms, and cryIAb controls corn borer. Different Cry proteins are specific to groups of insects, such as lepidopterans, coleopterans and dipterans."],
    ]),
    concepts("Transgenic animals", [
      ["Meaning", "Animals whose DNA has been manipulated to carry and express an extra (foreign) gene. Over 95 per cent are mice; others include rats, rabbits, pigs, sheep, cows and fish."],
      ["Uses", "Study of normal physiology and development; models for diseases such as cancer, cystic fibrosis, rheumatoid arthritis and Alzheimer's; biological products, for example α-1-antitrypsin for emphysema, and Rosie the transgenic cow (1997), whose milk contained human α-lactalbumin; testing the safety of vaccines such as polio vaccine; and chemical safety testing using animals made more sensitive to toxic substances."],
    ]),
    concepts("Biosafety, biopiracy and patents", [
      ["Biosafety", "GM organisms may have unpredicted effects on the environment and health. In India the Genetic Engineering Approval Committee (GEAC) decides the validity of GM research and the safety of releasing GM organisms for public use."],
      ["Biopiracy", "Use of bio-resources and traditional knowledge by companies or organisations without proper authorisation from the countries and people concerned and without compensatory payment."],
      ["Patents", "A patent is a right granted by a government to an inventor to prevent others from commercial use of the invention. Examples of controversy include patents granted on Basmati rice, turmeric and neem-based products, and India has amended its patent law to protect its bio-resources."],
    ]),
    table("Applications at a glance", ["Application", "Example", "Key point"], [
      ["Recombinant protein", "Humulin", "Chains A and B made in E. coli, then joined"],
      ["Recombinant vaccine", "Hepatitis B vaccine", "Surface antigen gene expressed in yeast"],
      ["Gene therapy", "ADA deficiency", "Functional ADA cDNA put into lymphocytes by a retroviral vector"],
      ["GM crop", "Bt cotton", "Cry protein kills bollworms"],
      ["Transgenic animal", "Rosie the cow", "Milk with human α-lactalbumin"],
    ]),
    mistakes("Common mistakes", [
      "Saying the Bt toxin is active in the bacterium. It is an inactive protoxin that is activated by the alkaline insect gut.",
      "Forgetting that insulin chains A and B were made separately and then joined, not as a single chain.",
      "Writing that gene therapy is a permanent cure when lymphocytes are used. Such cells are not immortal.",
      "Mixing up biosafety (risk of GMOs) with biopiracy (unauthorised use of bio-resources).",
    ]),
  ],
  cards: [
    c("Health", "Structure of human insulin.", "Chain A and chain B joined by disulphide bridges; made as a prohormone with C peptide, which is removed."),
    c("Health", "How was recombinant human insulin made?", "Genes for chains A and B were put in E. coli plasmids separately and the chains were joined by disulphide bonds (Eli Lilly, 1983)."),
    c("Health", "How is hepatitis B vaccine made?", "The surface antigen gene is cloned into yeast, which produces the antigen."),
    c("Health", "What are stem cells?", "Unspecialised cells that renew themselves and can differentiate."),
    c("Health", "Embryonic vs adult stem cells.", "Embryonic (inner cell mass): pluripotent. Adult (e.g. bone marrow): multipotent."),
    c("Health", "Define gene therapy.", "Delivering a normal gene to take over the function of a defective gene."),
    c("Health", "First gene therapy case?", "ADA deficiency in a 4-year-old girl in 1990, using a retroviral vector and her own lymphocytes."),
    c("Agriculture", "What are GMOs?", "Organisms whose genes have been altered by manipulation."),
    c("Agriculture", "How does the Bt toxin kill insects?", "Protoxin is activated in the alkaline gut, binds midgut cells, forms pores and the cells burst."),
    c("Agriculture", "Genes for cotton bollworm control.", "cryIAc and cryIIAb (and cryIAb for corn borer)."),
    c("Agriculture", "Name two benefits of GM crops.", "Reduced pesticide use and stress tolerance (also enhanced nutrition such as Golden Rice)."),
    c("Animals", "What is a transgenic animal?", "An animal carrying and expressing a foreign gene, most often a mouse."),
    c("Animals", "Uses of transgenic animals.", "Disease models, biological products, vaccine safety and chemical safety testing."),
    c("Animals", "What was special about Rosie?", "A transgenic cow whose milk contained human α-lactalbumin (1997)."),
    c("Ethics", "What is GEAC?", "Genetic Engineering Approval Committee: evaluates safety of GM research and release in India."),
    c("Ethics", "Define biopiracy and patent.", "Biopiracy: unauthorised use of bio-resources without compensation. Patent: a government right to prevent others from commercial use of an invention."),
  ],
  questions: [
    q("Health", 1, "Human insulin consists of", ["One polypeptide chain", "Two polypeptide chains A and B joined by disulphide bridges", "Three chains", "A single RNA strand"], 1, "Chain A and chain B are held by disulphide bonds.", "Two chains."),
    q("Health", 1, "Recombinant human insulin was first produced using", ["Yeast", "E. coli", "Agrobacterium", "Bacillus thuringiensis"], 1, "Eli Lilly used E. coli in 1983.", "A gut bacterium."),
    q("Health", 1, "Hepatitis B vaccine is produced in", ["Yeast", "Cattle", "Chicken eggs", "Mouse"], 0, "The surface antigen gene is expressed in yeast.", "A fungus."),
    q("Health", 2, "Stem cells from the inner cell mass of the blastocyst are", ["Unipotent", "Multipotent", "Pluripotent", "Totally differentiated"], 2, "They can give rise to nearly all cell types.", "Embryonic."),
    q("Health", 2, "The first clinical gene therapy was carried out for", ["Cystic fibrosis", "ADA deficiency", "Diabetes", "Haemophilia"], 1, "A child with adenosine deaminase deficiency was treated in 1990.", "An immune disorder."),
    q("Health", 2, "The C peptide of proinsulin is", ["Retained in mature insulin", "Removed during maturation", "Part of chain A", "Found only in cattle"], 1, "Its removal gives the mature two-chain insulin.", "An extra stretch."),
    q("Agriculture", 2, "Bt toxin is activated in the insect gut because of its", ["Acidic pH", "Alkaline pH", "Enzyme lipase", "Low temperature"], 1, "Alkaline conditions dissolve the crystals and activate the protoxin.", "Gut pH."),
    q("Agriculture", 2, "The gene that codes for protection against cotton bollworm in Bt cotton is", ["cryIAb", "cryIAc", "ampR", "lacZ"], 1, "cryIAc and cryIIAb control cotton bollworms; cryIAb is used against corn borer.", "Ends in Ac."),
    q("Agriculture", 2, "Golden Rice is rich in", ["Vitamin C", "Vitamin A", "Iron only", "Protein only"], 1, "It was modified for beta-carotene.", "Yellow colour."),
    q("Animals", 2, "More than 95 per cent of transgenic animals are", ["Rats", "Mice", "Pigs", "Sheep"], 1, "Mice are used most.", "Small rodents."),
    q("Animals", 2, "Rosie, the transgenic cow, produced milk containing", ["Human α-lactalbumin", "Insulin", "α-1-antitrypsin", "Bt toxin"], 0, "The milk was enriched with human α-lactalbumin.", "A milk protein."),
    q("Ethics", 2, "In India, the safety of GM organisms for public use is evaluated by", ["WHO", "GEAC", "ICMR only", "FAO"], 1, "The Genetic Engineering Approval Committee decides this.", "G-E-A-C."),
    q("Ethics", 2, "Unauthorised use of bio-resources by companies without compensation is called", ["Biosafety", "Biopiracy", "Bioremediation", "Biopatent"], 1, "Biopiracy deprives the source country and people of benefits.", "Piracy."),
    q("Health", 3, "A gene therapy using the patient's own lymphocytes needs repeated infusions because", ["The cells are immortal", "The lymphocytes are not immortal", "The vector kills them", "The gene is lost in all cells"], 1, "The corrected lymphocytes die over time.", "Limited lifespan."),
    q("Agriculture", 3, "Which crop-related use of biotechnology reduces the need for chemical pesticides?", ["Bt cotton", "Golden Rice", "Humulin", "Stem cells"], 0, "The Cry protein protects the crop against insects.", "Pest resistance."),
  ],
  challenge: [
    ar("Agriculture", "The Bt toxin is harmless to the bacterium that makes it.", "The toxin exists as an inactive protoxin until it is activated in the alkaline gut of an insect.", 0, "Only the insect gut activates it, so the bacterium is not harmed.", "Where is the toxin activated?"),
    ar("Health", "Recombinant insulin is preferred over insulin from cattle and pigs.", "Animal insulin can cause allergic reactions, while the recombinant product is human insulin.", 0, "The recombinant form avoids immune reaction.", "Source of insulin."),
    ar("Health", "Gene therapy using a patient's own corrected lymphocytes is not a permanent cure.", "Such lymphocytes are not immortal, so the patient needs periodic infusions.", 0, "The cells die over time, so treatment must be repeated unless the gene is placed in early embryonic cells.", "Do the corrected cells last forever?"),
    x("Ethics", 2, "A company obtains a patent on a plant product based on the traditional knowledge of local communities without sharing benefits. This is an example of", ["Biosafety", "Biopiracy", "Gene therapy", "Transgenesis"], 1, "This is the unauthorised use of bio-resources and traditional knowledge.", "Without authorisation."),
    x("Animals", 2, "Which is NOT a use of transgenic animals?", ["Producing human proteins in milk", "Testing vaccine safety", "Creating models of human disease", "Making cotton resistant to bollworm"], 3, "Bollworm-resistant cotton is a GM plant, not a transgenic animal.", "Look for the odd one."),
    x("Health", 3, "Which statement about stem cells is correct?", ["Embryonic stem cells are obtained from the inner cell mass of the blastocyst", "Adult stem cells are pluripotent", "Stem cells cannot divide", "Stem cell use never raises ethical issues"], 0, "Embryonic stem cells come from the inner cell mass.", "Blastocyst."),
  ],
};
