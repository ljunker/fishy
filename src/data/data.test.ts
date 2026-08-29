import {describe, expect, it} from 'vitest';
import {FishinatorEngine} from '../engine/FishinatorEngine';
import {loadFishinatorData} from '.';

describe('Fachdaten', () => {
  const data = loadFishinatorData();

  it('enthält den vereinbarten MVP-Umfang', () => {
    expect(data.fish).toHaveLength(30);
    expect(data.questions.length).toBeGreaterThanOrEqual(30);
    expect(data.sources.length).toBeGreaterThanOrEqual(2);
    expect(data.details).toHaveLength(30);
    expect(data.images).toHaveLength(30);
  });

  it('besitzt für jede Art genau eine Beschreibung und ein lizenziertes Bild', () => {
    const fishIds = data.fish.map((entry) => entry.id).sort();
    expect(data.details.map((entry) => entry.fishId).sort()).toEqual(fishIds);
    expect(data.images.map((entry) => entry.fishId).sort()).toEqual(fishIds);

    for (const detail of data.details) {
      expect(detail.characteristics.length).toBeGreaterThanOrEqual(3);
    }
    for (const image of data.images) {
      expect(image.src).toMatch(/^\.\/fish\/.+\.jpg$/);
      expect(image.creator).not.toBe('');
      expect(image.license).not.toBe('');
      expect(image.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
  });

  it('besitzt je Art ein vollständiges binäres Merkmalsprofil', () => {
    const featureIds = data.questions.map((question) => question.feature).sort();
    for (const fish of data.fish) {
      expect(Object.keys(fish.features).sort()).toEqual(featureIds);
      expect(Object.values(fish.features).every((value) => typeof value === 'boolean')).toBe(true);
    }
  });

  it('führt jede Art mit wahrheitsgemäßen Profilantworten in höchstens 20 Fragen zum Ergebnis', () => {
    for (const target of data.fish) {
      const engine = new FishinatorEngine(data.fish, data.questions);
      let snapshot = engine.start();

      while (snapshot.phase === 'asking') {
        const currentQuestion = snapshot.currentQuestion;
        expect(currentQuestion).not.toBeNull();
        snapshot = engine.answer(target.features[currentQuestion!.feature]);
      }

      expect(snapshot.answeredCount).toBeLessThanOrEqual(20);
      expect(snapshot.candidates.map((candidate) => candidate.id)).toContain(target.id);
    }
  });

  it('hat keine identischen Merkmalsprofile', () => {
    const signatures = data.fish.map((entry) =>
        data.questions.map((question) => Number(entry.features[question.feature])).join(''),
    );
    expect(new Set(signatures).size).toBe(signatures.length);
  });
});
