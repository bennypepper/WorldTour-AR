export type Locale = "id" | "en";

export type Continent =
  | "asia"
  | "europe"
  | "americas"
  | "africa"
  | "oceania";

export type LightingMode = "day" | "sunset" | "night";

export type ActiveTab = "explore" | "ar" | "passport" | "markers";

export type StampShape =
  | "circle"
  | "oval"
  | "octagon"
  | "rectangle"
  | "postage"
  | "diamond";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface LandmarkHotspot {
  id: string;
  position: [number, number, number];
  title: LocalizedText;
  detail: LocalizedText;
}

export interface TriviaQuestion {
  id: string;
  question: LocalizedText;
  options: [LocalizedText, LocalizedText, LocalizedText];
  correctIndex: 0 | 1 | 2;
  explanation: LocalizedText;
}

export interface Landmark {
  /** 1-based display number matching marker 01.jpg .. 16.jpg */
  number: number;
  /** 0-based MindAR targetIndex */
  targetIndex: number;
  slug: string;
  name: LocalizedText;
  nativeName?: string;
  country: LocalizedText;
  countryCode: string;
  city: LocalizedText;
  continent: Continent;
  yearBuilt: LocalizedText;
  heightOrScale: LocalizedText;
  coordinates: string;
  accentColor: string;
  stampInkColor: string;
  stampShape: StampShape;
  stampTagline: string;
  defaultTheta?: number;
  markerImage: string;
  description: LocalizedText;
  funFact: LocalizedText;
  hotspots: LandmarkHotspot[];
  trivia: TriviaQuestion[];
}

export interface StampRecord {
  slug: string;
  unlockedAt: string;
  arVerified: boolean;
  bestScore: number;
  totalQuestions: number;
  goldSeal: boolean;
}

export interface PassportState {
  version: 2;
  explorerName: string;
  startedAt: string | null;
  completedAt: string | null;
  stamps: Record<string, StampRecord>;
  scannedSlugs: string[];
}
