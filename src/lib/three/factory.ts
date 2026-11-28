import type { BuiltLandmark } from "@/lib/three/materials";
import {
  buildBigBen,
  buildBurjKhalifa,
  buildChristTheRedeemer,
  buildEiffelTower,
} from "@/lib/three/landmarks/groupA";
import {
  buildChichenItza,
  buildGreatPyramid,
  buildMountFuji,
  buildStatueOfLiberty,
} from "@/lib/three/landmarks/groupB";
import {
  buildGreatWall,
  buildMoai,
  buildPetronasTowers,
  buildSydneyOperaHouse,
} from "@/lib/three/landmarks/groupC";
import {
  buildGreatSphinx,
  buildLeaningTowerPisa,
  buildTajMahal,
  buildUlunDanuBeratan,
} from "@/lib/three/landmarks/groupD";

const BUILDERS: Record<string, () => BuiltLandmark> = {
  "burj-khalifa": buildBurjKhalifa,
  "big-ben": buildBigBen,
  "eiffel-tower": buildEiffelTower,
  "christ-the-redeemer": buildChristTheRedeemer,
  "chichen-itza": buildChichenItza,
  "mount-fuji": buildMountFuji,
  "great-pyramid": buildGreatPyramid,
  "statue-of-liberty": buildStatueOfLiberty,
  "great-wall": buildGreatWall,
  moai: buildMoai,
  "sydney-opera-house": buildSydneyOperaHouse,
  "petronas-towers": buildPetronasTowers,
  "leaning-tower-pisa": buildLeaningTowerPisa,
  "great-sphinx": buildGreatSphinx,
  "taj-mahal": buildTajMahal,
  "ulun-danu-beratan": buildUlunDanuBeratan,
};

export function buildLandmarkModel(slug: string): BuiltLandmark {
  const builder = BUILDERS[slug] ?? buildUlunDanuBeratan;
  return builder();
}

export const SUPPORTED_MODEL_SLUGS = Object.keys(BUILDERS);
