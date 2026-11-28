import { chapterKit, concepts, mistakes, table } from "../helpers";
import type { BioChapterContent } from "../types";

const { q, x, ar, c } = chapterKit("ecosystem");

export const content: BioChapterContent = {
  sections: [
    concepts("Ecosystem: patterns and components", [
      ["Ecosystem", "A functional unit of nature in which living organisms interact with each other and with the physical environment. Examples: forest, grassland and desert (terrestrial); pond, lake, wetland, river and estuary (aquatic). Crop fields and aquariums are man-made."],
      ["Structure", "Species composition and stratification, the vertical distribution of species at different levels: trees on top, then shrubs, herbs and grasses."],
      ["Biotic and abiotic components", "Producers (autotrophs), consumers (primary, secondary and tertiary) and decomposers form the biotic part; abiotic factors include water, light, temperature and soil."],
      ["Pond ecosystem", "Abiotic: water, solar energy, temperature, soil. Producers: phytoplankton, algae, floating, submerged and marginal plants. Consumers: zooplankton and free-swimming and bottom-dwelling animals. Decomposers: fungi, bacteria and flagellates."],
    ]),
    concepts("Productivity", [
      ["Primary production", "The amount of organic matter produced per unit area per unit time by plants during photosynthesis, measured as weight (g m⁻²) or energy (kcal m⁻²). Its rate is primary productivity (g m⁻² yr⁻¹ or kcal m⁻² yr⁻¹)."],
      ["GPP and NPP", "Gross primary productivity (GPP) is the rate of production of organic matter in photosynthesis. Net primary productivity (NPP) = GPP − R, where R is respiratory loss. NPP is the biomass available to consumers."],
      ["Secondary productivity", "The rate of formation of new organic matter by consumers."],
      ["Factors and totals", "Productivity depends on light, temperature, moisture, nutrient availability and the photosynthetic capacity of plants. The annual NPP of the whole biosphere is about 170 billion tonnes (dry weight), of which the oceans contribute only about 55 billion tonnes even though they cover about 70 per cent of the Earth."],
    ]),
    concepts("Decomposition", [
      ["Meaning", "Breakdown of complex organic matter (detritus: dead plant remains and dead animals with faecal matter) into inorganic substances such as CO2, water and nutrients."],
      ["Steps", "Fragmentation of detritus by detritivores such as earthworms; leaching of water-soluble nutrients into the soil; catabolism by bacterial and fungal enzymes into simpler inorganic substances; humification, the build-up of dark, colloidal, highly resistant humus that is a nutrient reservoir; and mineralisation, the slow release of inorganic nutrients from humus."],
      ["Factors", "Slow if the detritus is rich in lignin and chitin; faster if rich in nitrogen and sugars. Warm, moist, aerobic conditions favour decomposition; low temperature and anaerobiosis slow it down, so organic matter accumulates."],
    ]),
    concepts("Energy flow", [
      ["Source", "The sun is the only source of energy for nearly all ecosystems. Less than 50 per cent of incident solar radiation is photosynthetically active radiation (PAR), and plants capture only 2 to 10 per cent of the PAR."],
      ["Food chains", "In the grazing food chain (GFC) energy flows from plants to herbivores to carnivores. The detritus food chain (DFC) begins with dead organic matter and decomposers (fungi and bacteria). In aquatic ecosystems the GFC is the main channel; in terrestrial ecosystems more energy flows through the DFC."],
      ["Trophic levels", "Producers form the first trophic level, herbivores the second, primary carnivores the third and so on. The mass of living organisms at each level is the standing crop."],
      ["Ten per cent law", "Lindeman's law: only about 10 per cent of the energy passes to the next trophic level, the rest is lost as heat in respiration and other processes. Energy flow is unidirectional, so food chains are short."],
    ]),
    concepts("Ecological pyramids", [
      ["Pyramid of number", "Usually upright (many producers, fewer consumers). Inverted when one tree supports many insects, as in a parasitic food chain."],
      ["Pyramid of biomass", "Upright in terrestrial ecosystems. Inverted in a sea ecosystem, where the biomass of fishes exceeds that of the rapidly turning over phytoplankton."],
      ["Pyramid of energy", "Always upright, because some energy is lost as heat at each transfer. It can never be inverted."],
      ["Limitations", "Pyramids do not accommodate food webs, do not account for one species occupying two trophic levels, and give no place to saprotrophs."],
    ]),
    table("Pyramids compared", ["Pyramid", "Typical shape", "Can it be inverted?", "Example"], [
      ["Number", "Upright", "Yes", "Tree ecosystem, parasitic chain"],
      ["Biomass", "Upright", "Yes", "Sea ecosystem"],
      ["Energy", "Always upright", "Never", "Any ecosystem"],
    ]),
    mistakes("Common mistakes", [
      "Writing NPP = GPP + R. It is GPP − R.",
      "Saying decomposition needs no oxygen. It is largely an oxygen-requiring process.",
      "Believing the pyramid of energy can be inverted. It never can.",
      "Mixing up humification (humus formation) with mineralisation (release of inorganic nutrients).",
    ]),
  ],
  cards: [
    c("Structure", "What is stratification?", "The vertical distribution of species at different levels in an ecosystem."),
    c("Structure", "Components of a pond ecosystem.", "Abiotic factors, producers (phytoplankton, plants), consumers (zooplankton, fishes) and decomposers."),
    c("Productivity", "GPP and NPP relation.", "NPP = GPP − R (respiratory losses)."),
    c("Productivity", "What is secondary productivity?", "Rate of formation of new organic matter by consumers."),
    c("Productivity", "Annual NPP of the biosphere?", "About 170 billion tonnes dry weight; oceans contribute about 55 billion tonnes."),
    c("Decomposition", "Steps of decomposition.", "Fragmentation, leaching, catabolism, humification and mineralisation."),
    c("Decomposition", "What is humus?", "A dark, colloidal, highly resistant substance that decomposes extremely slowly and is a nutrient reservoir."),
    c("Decomposition", "What slows decomposition?", "Lignin and chitin in detritus, low temperature and lack of oxygen."),
    c("Energy flow", "What is PAR?", "Photosynthetically active radiation, less than 50 per cent of incident solar radiation; plants capture 2 to 10 per cent of it."),
    c("Energy flow", "GFC vs DFC.", "GFC begins with plants and herbivores; DFC begins with dead organic matter and decomposers."),
    c("Energy flow", "State the ten per cent law.", "Only about 10 per cent of energy transfers from one trophic level to the next (Lindeman)."),
    c("Energy flow", "What is standing crop?", "The mass of living organisms (biomass) or their number at each trophic level in a unit area."),
    c("Pyramids", "Pyramid of energy: shape and reason.", "Always upright because energy is lost as heat at each trophic transfer."),
    c("Pyramids", "Which pyramid is inverted in a sea ecosystem?", "The pyramid of biomass."),
    c("Pyramids", "Which pyramid is inverted for a tree ecosystem?", "The pyramid of numbers, since many insects feed on one tree."),
    c("Pyramids", "Limitations of ecological pyramids.", "They ignore food webs, species at two levels and saprotrophs."),
  ],
  questions: [
    q("Structure", 1, "Vertical distribution of different species in an ecosystem is called", ["Stratification", "Succession", "Zonation only", "Decomposition"], 0, "Stratification refers to layers such as trees, shrubs and herbs.", "Layers."),
    q("Structure", 1, "Crop field and aquarium are examples of", ["Natural ecosystems", "Man-made ecosystems", "Biomes", "Communities"], 1, "They are maintained by humans.", "Artificial."),
    q("Productivity", 1, "Net primary productivity is", ["GPP + R", "GPP − R", "R − GPP", "GPP × R"], 1, "NPP is GPP minus respiratory loss.", "Subtract."),
    q("Productivity", 2, "Secondary productivity refers to", ["Production of organic matter by plants", "Formation of new organic matter by consumers", "Decay of organic matter", "Respiration"], 1, "Producers contribute primary productivity; consumers secondary.", "Who forms it?"),
    q("Productivity", 2, "Despite covering about 70% of the Earth, oceans contribute only about this much NPP:", ["55 billion tonnes", "170 billion tonnes", "5 billion tonnes", "500 billion tonnes"], 0, "The total is about 170 billion tonnes; the oceans add about 55 billion.", "Roughly a third."),
    q("Decomposition", 2, "The process in which water-soluble inorganic nutrients move down the soil is", ["Fragmentation", "Leaching", "Humification", "Catabolism"], 1, "Leaching carries nutrients down the soil horizon.", "Water-soluble."),
    q("Decomposition", 2, "Humus is", ["Quickly decomposed", "Highly resistant to microbial action", "Made of lignin only", "Found only in water"], 1, "Humus decays very slowly and acts as a nutrient reservoir.", "Stable."),
    q("Decomposition", 2, "Decomposition is faster when the detritus is rich in", ["Lignin", "Chitin", "Nitrogen and sugars", "Cutin"], 2, "Lignin and chitin slow decomposition.", "Simple, nitrogen-rich."),
    q("Energy flow", 2, "Plants capture how much of the PAR?", ["50 to 60%", "2 to 10%", "30 to 40%", "Over 90%"], 1, "Only about 2 to 10 per cent of PAR is captured.", "Small share."),
    q("Energy flow", 2, "In an aquatic ecosystem the major conduit of energy flow is", ["Detritus food chain", "Grazing food chain", "Parasitic chain only", "Decomposer chain"], 1, "In terrestrial ecosystems more energy goes through the DFC.", "Aquatic."),
    q("Energy flow", 2, "According to the ten per cent law, if producers have 10,000 J, the primary consumers get about", ["10 J", "100 J", "1000 J", "5000 J"], 2, "10 per cent of 10,000 J is 1000 J.", "Take 10%."),
    q("Pyramids", 2, "Which ecological pyramid is always upright?", ["Number", "Biomass", "Energy", "None"], 2, "Energy is lost as heat at each level.", "Never inverted."),
    q("Pyramids", 2, "The pyramid of biomass in a sea ecosystem is generally", ["Upright", "Inverted", "Spindle shaped", "Absent"], 1, "Fish biomass exceeds that of phytoplankton, which turns over quickly.", "Small producers."),
    q("Pyramids", 3, "A single large tree supporting many insects gives a pyramid of numbers that is", ["Upright", "Inverted", "Straight", "Always spindle"], 1, "One producer supports many primary consumers.", "One base organism."),
    q("Pyramids", 3, "A limitation of pyramids is that they", ["Show food webs well", "Do not accommodate a species occupying two trophic levels", "Show energy loss exactly", "Include saprotrophs"], 1, "They also leave out saprotrophs and food webs.", "Simplification."),
  ],
  challenge: [
    ar("Energy flow", "Energy flow in an ecosystem is unidirectional.", "Energy lost as heat at each trophic level cannot be reused by producers.", 0, "Heat cannot be recaptured by photosynthesis, so energy flows one way.", "Where does lost energy go?"),
    ar("Pyramids", "The pyramid of energy is never inverted.", "Energy is lost as heat at each trophic transfer.", 0, "Each level holds less energy than the one below.", "Think about losses."),
    ar("Decomposition", "Decomposition proceeds faster in warm, moist conditions.", "Temperature and soil moisture are among the major climatic factors that control decomposition.", 0, "Microbial activity is high in warm, moist environments.", "Climate and microbes."),
    x("Productivity", 2, "The GPP of an ecosystem is 100 kcal m⁻² yr⁻¹ and respiratory loss is 40 kcal m⁻² yr⁻¹. The NPP is", ["140", "60", "40", "100"], 1, "NPP = GPP − R = 100 − 40 = 60.", "Subtract the respiratory loss."),
    x("Pyramids", 2, "In which ecosystem is the pyramid of biomass most likely inverted?", ["Grassland", "Forest", "Sea", "Desert"], 2, "Phytoplankton have a small standing crop but a rapid turnover.", "Rapid turnover of producers."),
    x("Decomposition", 3, "Which sequence of steps in decomposition is correct?", ["Fragmentation, leaching, catabolism, humification, mineralisation", "Humification, fragmentation, leaching, catabolism", "Mineralisation, leaching, humification, fragmentation", "Catabolism, fragmentation, mineralisation, leaching"], 0, "Detritus is fragmented, leached, catabolised, humified and finally mineralised.", "Break into pieces first."),
  ],
};
