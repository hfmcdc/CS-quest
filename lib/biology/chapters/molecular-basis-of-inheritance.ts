import { chapterKit, concepts, mistakes, table } from "../helpers";
import type { BioChapterContent } from "../types";

const { q, x, ar, c } = chapterKit("molecular-basis-of-inheritance");

export const content: BioChapterContent = {
  sections: [
    concepts("Search for the genetic material: DNA as genetic material", [
      ["Griffith (1928)", "In Streptococcus pneumoniae, live smooth (S, capsulated, virulent) and rough (R, non-virulent) strains behaved differently in mice. Heat-killed S cells mixed with live R cells killed the mice, and live S bacteria were recovered. Some transforming principle had passed from dead S to R."],
      ["Avery, MacLeod and McCarty", "Purified biochemicals from S cells. Only DNA caused transformation; DNase destroyed the activity, while proteases and RNase did not. DNA is the transforming principle."],
      ["Hershey and Chase (1952)", "Grew bacteriophages with radioactive 32P (labels DNA) or 35S (labels protein). After infection, blending and centrifuging, only 32P entered the bacterial cells. DNA, not protein, is the genetic material."],
      ["Requirements", "A genetic material must replicate, be chemically and structurally stable, allow mutation (slow changes), and express itself as Mendelian characters."],
    ]),
    concepts("Structure of DNA and RNA", [
      ["Nucleotide", "Nitrogenous base + pentose sugar + phosphate. A base attached to the sugar is a nucleoside. Purines are A and G; pyrimidines are C, T (DNA) and U (RNA)."],
      ["Polynucleotide", "Nucleotides join by 3'-5' phosphodiester bonds; the base is attached to C1' of the sugar by an N-glycosidic bond."],
      ["Double helix", "Watson and Crick (1953), using X-ray data of Wilkins and Franklin. Two antiparallel strands form a right-handed helix. A pairs with T by two hydrogen bonds, G with C by three, so purines equal pyrimidines (Chargaff). Pitch 3.4 nm, 10 base pairs per turn, so 0.34 nm per base pair."],
      ["RNA", "Ribose sugar and uracil in place of thymine; usually single stranded. The 2'-OH makes RNA more reactive and less stable than DNA."],
    ]),
    concepts("DNA packaging", [
      ["Prokaryotes", "Negatively charged DNA is held by positively charged proteins in a region called the nucleoid, in large loops that are supercoiled."],
      ["Eukaryotes", "Histones are positively charged (rich in lysine and arginine) basic proteins. Eight histone molecules (H2A, H2B, H3, H4, two of each) form a histone octamer; about 200 bp of DNA wrap round it to make a nucleosome, the repeating unit of chromatin. It looks like beads on a string."],
      ["Higher order", "Nucleosomes fold into chromatin fibres, which coil and condense at metaphase to form chromosomes, with help from non-histone chromosomal (NHC) proteins. Euchromatin is loosely packed, light-staining and transcriptionally active; heterochromatin is densely packed, dark-staining and inactive."],
    ]),
    concepts("DNA replication", [
      ["Semiconservative", "Each daughter DNA has one parental and one new strand. Meselson and Stahl (1958) grew E. coli in 15N medium, shifted it to 14N and used CsCl density gradient centrifugation. After one generation all DNA was of intermediate density; after two generations there were equal amounts of hybrid and light DNA."],
      ["Machinery", "Begins at the origin of replication. Helicase unwinds the helix to make a replication fork. DNA-dependent DNA polymerase adds deoxyribonucleoside triphosphates, which supply both substrate and energy, in the 5' to 3' direction only."],
      ["Strands", "The leading strand is synthesised continuously. The lagging strand is synthesised discontinuously as Okazaki fragments, which DNA ligase joins."],
    ]),
    concepts("Central dogma and transcription", [
      ["Central dogma", "Proposed by Francis Crick: DNA to RNA to protein. Temin and Baltimore showed reverse transcription (RNA to DNA) in some viruses."],
      ["Transcription unit", "Promoter (upstream, binding site for RNA polymerase), structural gene and terminator. The template strand (3' to 5') is copied; the coding strand has the same sequence as the RNA except that T is replaced by U."],
      ["Bacteria", "One RNA polymerase makes all RNAs, with a sigma factor for initiation and a rho factor for termination. mRNA is often polycistronic."],
      ["Eukaryotes", "RNA polymerase I makes rRNAs, II makes hnRNA (precursor of mRNA), III makes tRNA, 5S rRNA and snRNAs. hnRNA has exons and introns; introns are removed by splicing, a methylated guanosine cap is added at the 5' end and a poly-A tail (200 to 300 adenylates) at the 3' end, giving mature mRNA."],
    ]),
    concepts("Genetic code and translation", [
      ["Genetic code", "Triplet codons: 64 in all, of which 61 code for amino acids and 3 are stop codons (UAA, UAG, UGA). AUG is the start codon and codes for methionine. The code is unambiguous, degenerate (more than one codon for an amino acid), non-overlapping, comma-less and nearly universal. Nirenberg and Khorana (with Ochoa's enzyme) helped decipher it."],
      ["tRNA and ribosome", "tRNA is the adapter: a clover-leaf in 2D and L-shaped in 3D, with an anticodon loop and an amino-acid acceptor end. The ribosome has rRNAs and proteins in a large and a small subunit; rRNA of the large subunit acts as a ribozyme in peptide bond formation."],
      ["Steps", "Amino acids are activated by ATP and charged to tRNA. Initiation: small subunit binds mRNA at AUG with initiator tRNA. Elongation: peptide bonds form as the ribosome moves along mRNA. Termination: a release factor recognises a stop codon. The untranslated regions (UTRs) at both ends of mRNA help efficient translation."],
    ]),
    concepts("Gene regulation: the lac operon", [
      ["Parts", "Jacob and Monod: structural genes lacZ (β-galactosidase), lacY (permease) and lacA (transacetylase) under one promoter and operator, with a regulatory gene (lacI) that makes the repressor."],
      ["No lactose", "The repressor binds the operator and blocks RNA polymerase, so the genes are off."],
      ["Lactose present", "Lactose (allolactose) is the inducer. It binds and inactivates the repressor, so RNA polymerase transcribes the genes. This is negative regulation."],
    ]),
    concepts("Genome projects and DNA fingerprinting", [
      ["Human Genome Project", "1990 to 2003. Aims: identify all genes (about 20,000 to 25,000) and sequence the 3 billion base pairs, store the data, develop tools for analysis and address ethical, legal and social issues. Two approaches: expressed sequence tags (ESTs) and sequence annotation. Over 99.9 per cent of bases are the same in all people, less than 2 per cent code for proteins, and repeated sequences form a large part of the genome."],
      ["Rice genome", "Rice (Oryza sativa) has a genome of about 430 Mb on 12 chromosome pairs (2n = 24). Its sequence helps improve yield, stress tolerance and nutrition, and serves as a reference for other cereals."],
      ["DNA fingerprinting", "Developed by Alec Jeffreys. It uses VNTRs (variable number tandem repeats), repetitive satellite-type DNA that differs between individuals. Steps: isolate DNA, digest with restriction enzymes, separate by gel electrophoresis, transfer by blotting to a membrane, hybridise with a labelled VNTR probe, and detect by autoradiography. Used in forensics, paternity disputes and population studies."],
    ]),
    table("DNA and RNA compared", ["Feature", "DNA", "RNA"], [
      ["Sugar", "Deoxyribose", "Ribose"],
      ["Pyrimidines", "Cytosine, thymine", "Cytosine, uracil"],
      ["Strands", "Double stranded helix", "Usually single stranded"],
      ["Stability", "More stable", "Less stable, reactive 2'-OH"],
      ["Role", "Genetic material", "Messenger, adapter, structural and catalytic"],
    ]),
    mistakes("Common mistakes", [
      "Saying Hershey and Chase used 35S to label DNA. 35S labels protein; 32P labels DNA.",
      "Writing that replication proceeds 3' to 5'. Polymerase works only 5' to 3'.",
      "Confusing the template strand with the coding strand. The RNA matches the coding strand (T to U).",
      "Forgetting that only 61 codons code for amino acids; three are stop codons.",
    ]),
  ],
  cards: [
    c("Genetic material", "What did Griffith's experiment show?", "A transforming principle from heat-killed S bacteria converted live R bacteria into virulent S bacteria."),
    c("Genetic material", "What did Avery, MacLeod and McCarty prove?", "DNA is the transforming principle: DNase destroyed it, proteases and RNase did not."),
    c("Genetic material", "Why did Hershey and Chase use 32P and 35S?", "32P labels DNA (no sulphur) and 35S labels protein (no phosphorus), to see which enters the bacterium."),
    c("DNA and RNA", "Base pairing and hydrogen bonds in DNA.", "A=T with two hydrogen bonds; G≡C with three."),
    c("DNA and RNA", "Dimensions of the double helix.", "Pitch 3.4 nm, 10 bp per turn, so 0.34 nm per base pair."),
    c("Packaging", "What is a nucleosome?", "About 200 bp of DNA wrapped around a histone octamer (H2A, H2B, H3, H4 ×2)."),
    c("Packaging", "Euchromatin vs heterochromatin.", "Euchromatin: loose, light stain, active. Heterochromatin: dense, dark stain, inactive."),
    c("Replication", "What did Meselson and Stahl prove?", "DNA replication is semiconservative, using 15N/14N and CsCl density gradient centrifugation."),
    c("Replication", "What are Okazaki fragments?", "Short fragments made on the lagging strand, joined by DNA ligase."),
    c("Transcription and translation", "Define the transcription unit.", "Promoter, structural gene and terminator."),
    c("Transcription and translation", "How is hnRNA processed?", "Splicing out introns, 5' capping with methyl guanosine, and 3' poly-A tailing."),
    c("Transcription and translation", "State the stop codons.", "UAA, UAG and UGA."),
    c("Transcription and translation", "Start codon and what it codes for.", "AUG, which codes for methionine."),
    c("Transcription and translation", "Features of the genetic code.", "Triplet, degenerate, unambiguous, non-overlapping, comma-less and nearly universal."),
    c("Regulation", "What is the inducer of the lac operon?", "Lactose (allolactose), which binds the repressor and releases the operator."),
    c("Genomes", "What is a VNTR?", "A variable number of tandem repeats, the polymorphic DNA sequence used in DNA fingerprinting."),
  ],
  questions: [
    q("Genetic material", 1, "The transforming principle in Griffith's experiment was shown to be", ["Protein", "RNA", "DNA", "Polysaccharide"], 2, "Avery, MacLeod and McCarty showed that DNA caused transformation.", "DNase stopped it."),
    q("Genetic material", 1, "In the Hershey–Chase experiment, DNA was labelled with", ["35S", "32P", "14C", "15N"], 1, "DNA has phosphorus but no sulphur, so 32P labels DNA.", "Protein has sulphur."),
    q("DNA and RNA", 1, "The number of hydrogen bonds between G and C is", ["1", "2", "3", "4"], 2, "G and C are joined by three hydrogen bonds; A and T by two.", "The stronger pair."),
    q("Transcription and translation", 1, "Which of these is a stop codon?", ["AUG", "UAA", "UUU", "GGG"], 1, "UAA, UAG and UGA do not code for amino acids.", "A U-A-A triplet."),
    q("Replication", 2, "In the Meselson–Stahl experiment, after two generations in 14N the DNA formed", ["Only heavy DNA", "Only hybrid DNA", "Equal amounts of hybrid and light DNA", "Only light DNA"], 2, "Semiconservative replication gives hybrid DNA after one generation and half hybrid, half light after two.", "Half the molecules keep a 15N strand."),
    q("Packaging", 2, "A nucleosome consists of DNA wrapped around", ["A histone octamer", "Six histones", "RNA polymerase", "An NHC protein"], 0, "Eight histones (H2A, H2B, H3, H4, two of each) form the core.", "Octa means eight."),
    q("Replication", 2, "Okazaki fragments are formed on the", ["Leading strand", "Lagging strand", "Both strands", "RNA template"], 1, "The lagging strand is synthesised in short pieces because polymerase works only 5' to 3'.", "The discontinuous strand."),
    q("Transcription and translation", 2, "A template strand reads 3'-ATGCATGC-5'. The mRNA transcribed is", ["5'-UACGUACG-3'", "5'-ATGCATGC-3'", "5'-TACGTACG-3'", "3'-UACGUACG-5'"], 0, "mRNA is complementary and antiparallel to the template, with U instead of T.", "Complement it and use U."),
    q("Transcription and translation", 2, "Splicing in eukaryotic hnRNA removes the", ["Exons", "Introns", "Promoter", "Cap"], 1, "Introns are removed and exons are joined.", "Intervening sequences."),
    q("Transcription and translation", 2, "The anticodon of a tRNA is", ["Identical to the codon", "Complementary to the codon on mRNA", "Found on the ribosome", "Part of the stop codon"], 1, "It base-pairs with the mRNA codon during translation.", "It pairs with the codon."),
    q("Regulation", 2, "In the lac operon, the inducer acts by", ["Binding to the promoter", "Binding the repressor and inactivating it", "Binding RNA polymerase", "Destroying the operator"], 1, "Lactose (allolactose) binds the repressor so it cannot bind the operator.", "Negative regulation."),
    q("Transcription and translation", 2, "In eukaryotes, tRNA is transcribed by", ["RNA polymerase I", "RNA polymerase II", "RNA polymerase III", "Sigma factor"], 2, "RNA polymerase III makes tRNA, 5S rRNA and snRNAs.", "I, II, III."),
    q("Genomes", 2, "DNA fingerprinting is based on", ["Differences in mitochondria", "VNTR polymorphism", "Protein structure", "Chromosome number"], 1, "VNTRs vary between individuals and are inherited.", "Tandem repeats."),
    q("Genomes", 3, "About what proportion of the human genome codes for proteins?", ["Over 50 per cent", "About 25 per cent", "Less than 2 per cent", "100 per cent"], 2, "Most of the genome is non-coding, including a large share of repeats.", "A very small fraction."),
    q("Transcription and translation", 3, "The genetic code is said to be degenerate because", ["One codon codes for many amino acids", "More than one codon can code for the same amino acid", "It is found only in some organisms", "Codons overlap"], 1, "With 61 sense codons for 20 amino acids, most amino acids have several codons.", "Redundancy."),
  ],
  challenge: [
    ar("Genetic material", "Hershey and Chase used radioactive 32P and 35S in separate experiments.", "DNA contains phosphorus but no sulphur, whereas proteins contain sulphur but not phosphorus.", 0, "The two isotopes specifically label DNA and protein, so one can see which enters the bacterium.", "Which element is in which molecule?"),
    ar("Replication", "The lagging strand is synthesised in short fragments.", "DNA ligase joins the Okazaki fragments.", 1, "Both statements are true, but ligase does not explain why the strand is made in pieces; that is because polymerase works only 5' to 3'.", "Why must the lagging strand be made discontinuously?"),
    ar("DNA and RNA", "RNA is less stable than DNA.", "RNA contains deoxyribose sugar.", 2, "RNA is less stable, but it contains ribose, whose 2'-OH makes it reactive. R is false.", "Which sugar does RNA have?"),
    x("Replication", 2, "After one generation in 14N medium, E. coli DNA showed a single band of intermediate density. This ruled out", ["Semiconservative replication", "Conservative replication", "Dispersive replication", "Any replication"], 1, "Conservative replication would give two bands, one heavy and one light.", "What would a conservative result look like?"),
    x("Regulation", 3, "A mutation in the lacI gene stops the repressor from binding to the operator. The result is that the structural genes are", ["Never expressed", "Expressed even without lactose", "Expressed only with glucose", "Deleted"], 1, "With no repressor on the operator, RNA polymerase transcribes the genes all the time.", "What does the repressor do normally?"),
    x("Genomes", 3, "In a paternity test using DNA fingerprinting, each VNTR band of the child should match", ["Only the mother", "Only the putative father", "A band of either the mother or the father", "Neither parent"], 2, "A child inherits one allele from each parent, so every band must be traceable to one of them.", "Inheritance comes from both parents."),
  ],
};
