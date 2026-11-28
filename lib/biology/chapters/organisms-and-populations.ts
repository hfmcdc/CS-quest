import { chapterKit, concepts, mistakes, table } from "../helpers";
import type { BioChapterContent } from "../types";

const { q, x, ar, c } = chapterKit("organisms-and-populations");

export const content: BioChapterContent = {
  sections: [
    concepts("Population interactions: predation and competition", [
      ["Interactions", "Species interact in ways that benefit, harm or have no effect on each partner. Mutualism is (+, +), competition is (−, −), and predation and parasitism are (+, −): the predator or parasite gains and the prey or host is harmed."],
      ["Predation", "Transfers energy fixed by plants to higher trophic levels, keeps prey populations under control, and maintains species diversity by reducing competition among prey species. In the rocky intertidal of the American Pacific coast, removal of the starfish Pisaster led to the extinction of more than 10 invertebrate species within a year because competition went unchecked. Predators are also used in biological control."],
      ["Prey defences", "Camouflage (cryptic colouration of insects and frogs), poisonous or bad-tasting chemicals (monarch butterfly feeds on a poisonous plant and becomes distasteful; Calotropis makes cardiac glycosides), and thorns in Acacia and cactus."],
      ["Competition", "Occurs when closely related species compete for the same limiting resources. Gause's competitive exclusion principle states that two closely related species competing for the same resources cannot coexist indefinitely, and the inferior one is eliminated. The Abingdon tortoise went extinct on the Galapagos within a decade after goats were introduced. In Connell's study, Chthamalus was excluded from the lower intertidal by Balanus."],
      ["Resource partitioning", "Competing species avoid competition by feeding on different resources or at different times or places. MacArthur showed that five closely related warbler species coexist on one tree by foraging in different zones."],
    ]),
    concepts("Population interactions: parasitism and mutualism", [
      ["Parasitism", "A parasite lives on or in a host and obtains food from it, harming it. Parasites are often host specific. They reduce the host's survival, growth and reproduction, and so reduce its density."],
      ["Kinds of parasite", "Ectoparasites live on the surface of the host (lice on humans, ticks on dogs, copepods on marine fishes, and Cuscuta, a parasitic plant). Endoparasites live inside (liver fluke, tapeworm). In brood parasitism the cuckoo lays eggs in a crow's nest, and the eggs resemble the host's eggs in size and colour."],
      ["Adaptations of parasites", "Loss of unnecessary sense organs, adhesive organs or suckers, loss of the digestive system in some, high reproductive capacity, and complex life cycles with intermediate hosts or vectors (the liver fluke uses snails and fish)."],
      ["Mutualism", "Both partners benefit. Lichens are a mutualism of an alga or cyanobacterium with a fungus. Mycorrhizae are a mutualism of fungi with roots of higher plants: the fungus absorbs nutrients and the plant supplies carbohydrates. In fig trees and wasps, each fig species has its own wasp pollinator, and the wasp lays eggs in the fruit. The orchid Ophrys mimics a female bee, so the male bee attempts to mate with the flower and pollinates it."],
    ]),
    concepts("Population attributes", [
      ["Population", "A group of individuals of the same species living in a given area, with attributes of birth rate, death rate, sex ratio, age distribution and density."],
      ["Birth and death rates", "Birth rate (natality) is the number of births per individual per unit time; death rate (mortality) is the number of deaths per individual per unit time. Population size changes as Nt+1 = Nt + [(B + I) − (D + E)], where B is births, D deaths, I immigration and E emigration."],
      ["Age distribution", "Shown as an age pyramid with pre-reproductive, reproductive and post-reproductive groups. A triangular (expanding) pyramid has a broad base of young; a bell-shaped (stable) pyramid has about equal young and reproductive groups; an urn-shaped (declining) pyramid has fewer young."],
    ]),
    concepts("Population growth", [
      ["Exponential growth", "When resources are unlimited, growth is J-shaped: dN/dt = rN and Nt = N0 e^(rt), where r is the intrinsic rate of natural increase (birth rate minus death rate)."],
      ["Logistic growth", "In nature resources are limited, so growth is S-shaped (Verhulst–Pearl logistic growth): dN/dt = rN (K − N)/K. K is the carrying capacity, the maximum number the environment can support. The curve has a lag phase, a log (exponential) phase, a deceleration phase and an asymptote or stationary phase."],
    ]),
    table("Population interactions", ["Interaction", "Species A", "Species B", "Example"], [
      ["Mutualism", "+", "+", "Lichens, mycorrhiza, fig and wasp"],
      ["Competition", "−", "−", "Chthamalus and Balanus; warblers"],
      ["Predation", "+", "−", "Tiger and deer, Pisaster"],
      ["Parasitism", "+", "−", "Tapeworm, lice, Cuscuta, cuckoo"],
    ]),
    table("Growth models", ["Feature", "Exponential", "Logistic"], [
      ["Shape", "J-shaped", "S-shaped"],
      ["Resources", "Unlimited", "Limited"],
      ["Equation", "dN/dt = rN", "dN/dt = rN (K − N)/K"],
      ["Carrying capacity", "Not reached", "Population levels off at K"],
    ]),
    mistakes("Common mistakes", [
      "Saying parasitism is (+, +). It is (+, −).",
      "Calling Cuscuta an ectoparasite animal. It is a parasitic plant (angiosperm) living on the host's surface.",
      "Forgetting that r = birth rate minus death rate, and that K is the carrying capacity, not growth rate.",
      "Using the J-shaped curve for natural populations; this applies only when resources are unlimited.",
    ]),
  ],
  cards: [
    c("Interactions", "Interaction signs for mutualism, competition, predation, parasitism.", "Mutualism +/+, competition −/−, predation +/−, parasitism +/−."),
    c("Interactions", "Why are predators important?", "They transfer energy to higher levels, control prey numbers and reduce competition among prey species."),
    c("Interactions", "What did the Pisaster removal experiment show?", "Without the predator starfish, more than 10 invertebrate species went extinct due to competition."),
    c("Interactions", "State Gause's competitive exclusion principle.", "Two closely related species competing for the same limiting resources cannot coexist indefinitely."),
    c("Interactions", "What is resource partitioning?", "Competing species avoid competition by using different resources, e.g. MacArthur's warblers on one tree."),
    c("Interactions", "Examples of prey defences.", "Camouflage, poisonous chemicals (monarch butterfly, Calotropis) and thorns (Acacia, cactus)."),
    c("Interactions", "Ectoparasite vs endoparasite examples.", "Ectoparasites: lice, ticks, copepods, Cuscuta. Endoparasites: liver fluke, tapeworm."),
    c("Interactions", "What is brood parasitism?", "A bird such as the cuckoo lays eggs in another bird's nest, and the eggs resemble the host's."),
    c("Interactions", "Name three mutualisms.", "Lichens, mycorrhiza and fig trees with wasps (also orchids and bees)."),
    c("Interactions", "Adaptations of parasites.", "Loss of sense organs, suckers or hooks, loss of digestive system, high reproductive capacity and complex life cycles."),
    c("Attributes", "Equation for change in population size.", "Nt+1 = Nt + [(B + I) − (D + E)]."),
    c("Attributes", "Three types of age pyramid.", "Expanding (triangular), stable (bell-shaped) and declining (urn-shaped)."),
    c("Growth", "Exponential growth equation.", "dN/dt = rN and Nt = N0 e^(rt); J-shaped curve."),
    c("Growth", "Logistic growth equation.", "dN/dt = rN (K − N)/K; S-shaped curve."),
    c("Growth", "What is carrying capacity?", "The maximum population size that the environment can sustain (K)."),
    c("Growth", "Phases of a logistic curve.", "Lag, log (exponential), deceleration and stationary or asymptote."),
  ],
  questions: [
    q("Interactions", 1, "An interaction in which both species benefit is", ["Competition", "Mutualism", "Predation", "Parasitism"], 1, "Mutualism is (+, +).", "Both gain."),
    q("Interactions", 1, "Cuscuta growing on a hedge plant is an example of", ["Mutualism", "Parasitism", "Predation", "Competition"], 1, "Cuscuta is a parasitic angiosperm that draws food from the host.", "A parasitic plant."),
    q("Interactions", 1, "Lichens represent", ["Parasitism", "Mutualism between a fungus and an alga or cyanobacterium", "Predation", "Competition"], 1, "Both partners benefit.", "Fungus plus photosynthetic partner."),
    q("Interactions", 1, "The extinction of the Abingdon tortoise after the introduction of goats is an example of", ["Mutualism", "Competition", "Parasitism", "Brood parasitism"], 1, "The goats were better at browsing and outcompeted the tortoise for food.", "Introduced herbivores."),
    q("Interactions", 2, "Gause's principle states that", ["Competition is useless", "Closely related species competing for the same resources cannot coexist indefinitely", "Predators eliminate all prey", "Parasites need no host"], 1, "The competitively inferior species is eliminated.", "Competitive exclusion."),
    q("Interactions", 2, "MacArthur's warbler study illustrates", ["Mutualism", "Resource partitioning", "Brood parasitism", "Predation"], 1, "Five warbler species coexist by feeding in different parts of one tree.", "Sharing a tree."),
    q("Interactions", 2, "Which of these is NOT an adaptation of a parasite?", ["Loss of sense organs", "Adhesive organs or suckers", "High reproductive capacity", "Highly developed digestive system"], 3, "Many parasites lose or reduce their digestive systems.", "They absorb food from the host."),
    q("Interactions", 2, "The cuckoo laying eggs in the nest of a crow is an example of", ["Predation", "Brood parasitism", "Mutualism", "Competition"], 1, "The host raises the cuckoo's young.", "Brood."),
    q("Interactions", 2, "The orchid Ophrys is pollinated by bees through", ["Nectar reward", "Sexual deceit, mimicking a female bee", "Wind", "Water"], 1, "The male bee attempts to mate with the flower.", "A trick."),
    q("Attributes", 2, "In the equation Nt+1 = Nt + [(B + I) − (D + E)], E stands for", ["Evolution", "Emigration", "Environment", "Energy"], 1, "E is the number of individuals leaving the population.", "Leaving."),
    q("Attributes", 2, "A pyramid with a very broad base of pre-reproductive individuals represents", ["A declining population", "A stable population", "An expanding population", "An extinct population"], 2, "Many young individuals will enter the reproductive age.", "Triangular."),
    q("Growth", 2, "The S-shaped growth curve is called", ["Exponential growth", "Logistic (Verhulst–Pearl) growth", "Geometric decline", "Linear growth"], 1, "It occurs when resources are limited.", "Limited resources."),
    q("Growth", 2, "In the logistic equation, K represents", ["Birth rate", "Carrying capacity", "Death rate", "Intrinsic rate of increase"], 1, "K is the maximum number that the environment can support.", "A limit."),
    q("Growth", 3, "The intrinsic rate of natural increase r is", ["b + d", "b − d", "b × d", "N/K"], 1, "r equals birth rate minus death rate.", "Net of births and deaths."),
    q("Interactions", 3, "Pisaster is called a keystone predator because", ["It is the largest animal", "Removing it caused a drop in species diversity", "It is a producer", "It is a decomposer"], 1, "Its removal allowed competition to eliminate several prey species.", "Effect on diversity."),
  ],
  challenge: [
    ar("Interactions", "Predators help maintain species diversity in a community.", "They reduce the intensity of competition among prey species.", 0, "By keeping dominant prey in check, they allow weaker competitors to survive.", "Think about the Pisaster example."),
    ar("Growth", "Natural populations usually show logistic growth.", "Resources in nature are limited, so growth levels off at the carrying capacity.", 0, "Limited resources set an upper limit K, giving an S-shaped curve.", "J or S?"),
    ar("Interactions", "In parasitism the host is harmed.", "The parasite obtains food from the host and may reduce its survival, growth and reproduction.", 0, "Parasitism is a (+, −) interaction, and the harm comes from the parasite drawing its food from the host.", "Check the signs."),
    x("Growth", 2, "A population of 500 individuals has 80 births, 30 deaths, 20 immigrants and 10 emigrants in a year. The population size at the end of the year is", ["540", "560", "580", "620"], 1, "Nt+1 = 500 + [(80 + 20) − (30 + 10)] = 500 + 60 = 560.", "Apply the equation."),
    x("Interactions", 2, "Two species of Paramecium grown separately thrive, but together one disappears. This demonstrates", ["Mutualism", "Competitive exclusion", "Predation", "Commensalism"], 1, "This is Gause's experimental support for the competitive exclusion principle.", "Same resources."),
    x("Interactions", 3, "A fig species is pollinated only by its own wasp species, whose larvae feed on some of the seeds. This relationship is", ["Competition", "Mutualism", "Parasitism", "Amensalism"], 1, "Both partners benefit: pollination for the fig and a nursery for the wasp.", "Benefits for both."),
  ],
};
