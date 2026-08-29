import {z} from 'zod';
import type {FishinatorData, SourceCategory} from '../models/types';

const sourceReferenceSchema = z.object({
  sourceId: z.string().trim().min(1),
  locator: z.string().trim().min(1),
});

const sourceSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  publisher: z.string().trim().min(1),
  url: z.url(),
  accessedAt: z.iso.date(),
  category: z.enum(['occurrence', 'diagnostic']),
});

const fishSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  scientificName: z.string().trim().min(1),
  features: z.record(z.string().trim().min(1), z.boolean()),
  sourceRefs: z.array(sourceReferenceSchema).min(2),
});

const questionSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string().trim().min(1),
  feature: z.string().trim().min(1),
  appliesToFishIds: z.array(z.string().trim().min(1)).min(2),
  yesDescription: z.string().trim().min(1),
  noDescription: z.string().trim().min(1),
  sourceRefs: z.array(sourceReferenceSchema).min(1),
});

const gfiStatusSchema = z.enum([
  'ausgestorben',
  'extrem selten',
  'sehr selten',
  'selten',
  'mäßig häufig',
  'häufig',
  'sehr häufig',
  'unbekannt',
  'nichtheimisch',
]);

const fishDetailSchema = z.object({
  fishId: z.string().trim().min(1),
  description: z.string().trim().min(1),
  characteristics: z.array(z.string().trim().min(1)).min(2).max(6),
  gfiStatuses: z.array(gfiStatusSchema).min(1).max(2).optional(),
  ambiguityNote: z.string().trim().min(1).optional(),
});

const fishImageSchema = z.object({
  fishId: z.string().trim().min(1),
  src: z.string().regex(/^(?:\.\/fish\/[a-z0-9-]+\.(?:jpg|png|webp)|\.\/icon-512\.png)$/),
  alt: z.string().trim().min(1),
  creator: z.string().trim().min(1),
  license: z.string().trim().min(1),
  licenseUrl: z.url().nullable(),
  sourceUrl: z.url(),
  sourceFile: z.string().trim().min(1),
  isPlaceholder: z.boolean(),
});

function assertUnique(values: string[], label: string): void {
  const duplicates = values.filter((value, index) => values.indexOf(value) !== index);
  if (duplicates.length > 0) {
    throw new Error(`${label} sind nicht eindeutig: ${[...new Set(duplicates)].join(', ')}`);
  }
}

export function validateData(input: {
  fish: unknown;
  questions: unknown;
  sources: unknown;
  details: unknown;
  images: unknown;
}): FishinatorData {
  const fish = z.array(fishSchema).min(30).parse(input.fish);
  const questions = z.array(questionSchema).min(30).parse(input.questions);
  const sources = z.array(sourceSchema).min(2).parse(input.sources);
  const details = z.array(fishDetailSchema).min(30).parse(input.details);
  const images = z.array(fishImageSchema).min(30).parse(input.images);

  assertUnique(fish.map((entry) => entry.id), 'Fisch-IDs');
  assertUnique(questions.map((entry) => entry.id), 'Frage-IDs');
  assertUnique(questions.map((entry) => entry.feature), 'Frage-Features');
  assertUnique(sources.map((entry) => entry.id), 'Quellen-IDs');
  assertUnique(details.map((entry) => entry.fishId), 'Artbeschreibungs-IDs');
  assertUnique(images.map((entry) => entry.fishId), 'Fischbild-IDs');

  const sourceCategories = new Map<string, SourceCategory>(
      sources.map((source) => [source.id, source.category]),
  );
  const featureIds = questions.map((question) => question.feature).sort();
  const fishIds = fish.map((entry) => entry.id).sort();

  for (const [label, ids] of [
    ['Artbeschreibungen', details.map((entry) => entry.fishId).sort()],
    ['Fischbilder', images.map((entry) => entry.fishId).sort()],
  ] as const) {
    if (ids.length !== fishIds.length || ids.some((id, index) => id !== fishIds[index])) {
      throw new Error(`${label} müssen exakt alle Fisch-IDs abdecken.`);
    }
  }

  for (const entry of fish) {
    const entryFeatureIds = Object.keys(entry.features).sort();
    if (
        entryFeatureIds.length !== featureIds.length ||
        entryFeatureIds.some((feature, index) => feature !== featureIds[index])
    ) {
      throw new Error(`Merkmalsprofil für ${entry.name} ist unvollständig oder enthält unbekannte Features.`);
    }

    const categories = new Set(
        entry.sourceRefs.map((reference) => {
          const category = sourceCategories.get(reference.sourceId);
          if (!category) throw new Error(`Unbekannte Quelle ${reference.sourceId} bei ${entry.name}.`);
          return category;
        }),
    );
    if (!categories.has('occurrence') || !categories.has('diagnostic')) {
      throw new Error(`${entry.name} benötigt je eine Vorkommens- und Merkmalsquelle.`);
    }
  }

  for (const question of questions) {
    assertUnique(question.appliesToFishIds, `Geltungsbereich der Frage ${question.id}`);
    const scopedFish = question.appliesToFishIds.map((fishId) => {
      const entry = fish.find((candidate) => candidate.id === fishId);
      if (!entry) throw new Error(`Unbekannte Fisch-ID ${fishId} im Geltungsbereich von ${question.id}.`);
      return entry;
    });
    const yesCount = scopedFish.filter((entry) => entry.features[question.feature]).length;
    if (yesCount === 0 || yesCount === scopedFish.length) {
      throw new Error(`Frage ${question.id} trennt ihren Geltungsbereich nicht.`);
    }

    const hasDiagnosticSource = question.sourceRefs.some((reference) => {
      const category = sourceCategories.get(reference.sourceId);
      if (!category) throw new Error(`Unbekannte Quelle ${reference.sourceId} bei Frage ${question.id}.`);
      return category === 'diagnostic';
    });
    if (!hasDiagnosticSource) {
      throw new Error(`Frage ${question.id} benötigt eine diagnostische Quelle.`);
    }
  }

  return {fish, questions, sources, details, images};
}
