export type FeatureId = string;
export type Answer = boolean | null;

export type SourceCategory = 'occurrence' | 'diagnostic';

export interface SourceReference {
  sourceId: string;
  locator: string;
}

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  accessedAt: string;
  category: SourceCategory;
}

export interface Fish {
  id: string;
  name: string;
  scientificName: string;
  features: Record<FeatureId, boolean>;
  sourceRefs: SourceReference[];
}

export interface Question {
  id: string;
  text: string;
  feature: FeatureId;
  appliesToFishIds?: string[];
  yesDescription?: string;
  noDescription?: string;
  sourceRefs: SourceReference[];
}

export type GfiStatus =
    | 'ausgestorben'
    | 'extrem selten'
    | 'sehr selten'
    | 'selten'
    | 'mäßig häufig'
    | 'häufig'
    | 'sehr häufig'
    | 'unbekannt'
    | 'nichtheimisch';

export interface FishDetail {
  fishId: string;
  description: string;
  characteristics: string[];
  gfiStatuses?: GfiStatus[];
  ambiguityNote?: string;
}

export interface FishImage {
  fishId: string;
  src: string;
  alt: string;
  creator: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
  sourceFile: string;
  isPlaceholder: boolean;
}

export type EnginePhase = 'idle' | 'asking' | 'finished';

export type FinishReason =
    | 'exact-match'
    | 'no-match'
    | 'question-limit'
    | 'indistinguishable';

export interface EngineSnapshot {
  phase: EnginePhase;
  currentQuestion: Question | null;
  candidates: Fish[];
  answeredCount: number;
  askedQuestionIds: string[];
  finishReason: FinishReason | null;
}

export interface FishinatorData {
  fish: Fish[];
  questions: Question[];
  sources: Source[];
  details: FishDetail[];
  images: FishImage[];
}
