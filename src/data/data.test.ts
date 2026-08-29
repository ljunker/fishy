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

  it('erklärt die nicht beantwortete Kiemenreusen-Unterscheidung von Maifisch und Finte', () => {
    const notes = ['alosa-alosa', 'twaite-shad'].map(
        (fishId) => data.details.find((entry) => entry.fishId === fishId)?.ambiguityNote,
    );

    expect(notes[0]).toMatch(/Kiemenreusendornen/);
    expect(notes[1]).toBe(notes[0]);
  });

  it('übernimmt die im GfI-Schlüssel gedruckten Statusangaben', () => {
    const statusesByFishId = new Map(
        data.details.map((detail) => [detail.fishId, detail.gfiStatuses]),
    );

    expect(data.details.filter((detail) => detail.gfiStatuses)).toHaveLength(111);
    expect(statusesByFishId.get('alosa-alosa')).toEqual(['extrem selten']);
    expect(statusesByFishId.get('acipenser-oxyrinchus')).toEqual(['ausgestorben']);
    expect(statusesByFishId.get('ameiurus-melas')).toEqual(['nichtheimisch', 'sehr selten']);
    expect(statusesByFishId.get('perch')).toEqual(['sehr häufig']);
    expect(statusesByFishId.get('eel')).toBeUndefined();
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

  it('schließt bei durchgehend unbekannten Merkmalen keine Art aus', () => {
    const engine = new FishinatorEngine(data.fish, data.questions);
    let snapshot = engine.start();

    while (snapshot.phase === 'asking') snapshot = engine.answer(null);

    expect(snapshot.answeredCount).toBe(30);
    expect(snapshot.finishReason).toBe('question-limit');
    expect(snapshot.candidates).toHaveLength(119);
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
