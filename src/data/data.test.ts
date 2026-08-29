import {describe, expect, it} from 'vitest';
import {FishinatorEngine} from '../engine/FishinatorEngine';
import {loadFishinatorData} from '.';

describe('Fachdaten', () => {
  const data = loadFishinatorData();

  it('enthält den vereinbarten MVP-Umfang', () => {
    expect(data.fish).toHaveLength(119);
    expect(data.questions).toHaveLength(113);
    expect(data.sources.length).toBeGreaterThanOrEqual(2);
    expect(data.details).toHaveLength(119);
    expect(data.images).toHaveLength(119);
  });

  it('besitzt für jede Art genau eine Beschreibung und ein lizenziertes Bild', () => {
    const fishIds = data.fish.map((entry) => entry.id).sort();
    expect(data.details.map((entry) => entry.fishId).sort()).toEqual(fishIds);
    expect(data.images.map((entry) => entry.fishId).sort()).toEqual(fishIds);

    for (const detail of data.details) {
      expect(detail.characteristics.length).toBeGreaterThanOrEqual(2);
    }
    for (const image of data.images) {
      expect(image.src).toMatch(/^(?:\.\/fish\/.+\.(?:jpg|png|webp)|\.\/icon-512\.png)$/);
      expect(image.creator).not.toBe('');
      expect(image.license).not.toBe('');
      if (!image.isPlaceholder) {
        expect(image.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      }
    }
  });

  it('besitzt je Art ein vollständiges binäres Merkmalsprofil', () => {
    const featureIds = data.questions.map((question) => question.feature).sort();
    for (const fish of data.fish) {
      expect(Object.keys(fish.features).sort()).toEqual(featureIds);
      expect(Object.values(fish.features).every((value) => typeof value === 'boolean')).toBe(true);
    }
  });

  it('führt jede Art mit wahrheitsgemäßen Profilantworten in höchstens 30 Fragen zum Ergebnis', () => {
    for (const target of data.fish) {
      const engine = new FishinatorEngine(data.fish, data.questions);
      let snapshot = engine.start();

      while (snapshot.phase === 'asking') {
        const currentQuestion = snapshot.currentQuestion;
        expect(currentQuestion).not.toBeNull();
        snapshot = engine.answer(target.features[currentQuestion!.feature]);
      }

      expect(snapshot.answeredCount).toBeLessThanOrEqual(30);
      expect(snapshot.candidates.map((candidate) => candidate.id)).toContain(target.id);
    }
  });

  it('weist nur die fachlich nicht äußerlich trennbaren Profilgruppen aus', () => {
    const groups = new Map<string, string[]>();
    for (const entry of data.fish) {
      const signature = data.questions.map((question) => Number(entry.features[question.feature])).join('');
      groups.set(signature, [...(groups.get(signature) ?? []), entry.scientificName]);
    }
    expect([...groups.values()].filter((group) => group.length > 1)).toEqual([
      ['Carassius auratus', 'Carassius gibelio', 'Carassius langsdorfii'],
      ['Phoxinus csikii', 'Phoxinus marsilii', 'Phoxinus morella', 'Phoxinus phoxinus'],
    ]);
  });
});
