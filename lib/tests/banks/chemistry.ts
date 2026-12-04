import type { TestBank } from "../types";
import { QS as solutions } from "./chemistry/solutions";
import { QS as electrochemistry } from "./chemistry/electrochemistry";
import { QS as chemicalKinetics } from "./chemistry/chemical-kinetics";
import { QS as dAndFBlock } from "./chemistry/d-and-f-block-elements";
import { QS as coordinationCompounds } from "./chemistry/coordination-compounds";
import { QS as haloalkanesAndHaloarenes } from "./chemistry/haloalkanes-and-haloarenes";
import { QS as alcoholsPhenolsAndEthers } from "./chemistry/alcohols-phenols-and-ethers";
import { QS as aldehydesKetonesAndCarboxylicAcids } from "./chemistry/aldehydes-ketones-and-carboxylic-acids";
import { QS as amines } from "./chemistry/amines";
import { QS as biomolecules } from "./chemistry/biomolecules";

export const BANK: TestBank = {
  solutions,
  electrochemistry,
  "chemical-kinetics": chemicalKinetics,
  "d-and-f-block-elements": dAndFBlock,
  "coordination-compounds": coordinationCompounds,
  "haloalkanes-and-haloarenes": haloalkanesAndHaloarenes,
  "alcohols-phenols-and-ethers": alcoholsPhenolsAndEthers,
  "aldehydes-ketones-and-carboxylic-acids": aldehydesKetonesAndCarboxylicAcids,
  amines,
  biomolecules,
};
