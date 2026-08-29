import {describe, expect, it} from 'vitest';
import type {Fish, Question} from '../models/types';
import {
  chooseBestQuestion,
  filterCandidates,
  finishReasonFor,
  FishinatorEngine,
} from './FishinatorEngine';

const reference = [{sourceId: 'test', locator: 'test'}];

function question(id: string): Question {
  return {id, text: id, feature: id, sourceRefs: reference};
}

function fish(id: string, features: Record<string, boolean>): Fish {
  return {id, name: id, scientificName: id, features, sourceRefs: reference};
}

describe('FishinatorEngine', () => {
  it('filtert Kandidaten passend zur Antwort', () => {
    const q = question('striped');
    const candidates = [fish('Barsch', {striped: true}), fish('Zander', {striped: false})];

    expect(filterCandidates(candidates, q, true).map((entry) => entry.id)).toEqual(['Barsch']);
    expect(filterCandidates(candidates, q, false).map((entry) => entry.id)).toEqual(['Zander']);
  });

  it('kann defensiv eine leere Kandidatenmenge erkennen', () => {
    const q = question('striped');
    expect(filterCandidates([fish('Barsch', {striped: true})], q, false)).toEqual([]);
    expect(finishReasonFor([], 1, 20)).toBe('no-match');
  });

  it('wählt die Frage mit der gleichmäßigsten Aufteilung', () => {
    const questions = [question('balanced'), question('uneven')];
    const candidates = [
      fish('a', {balanced: true, uneven: true}),
      fish('b', {balanced: true, uneven: false}),
      fish('c', {balanced: false, uneven: false}),
      fish('d', {balanced: false, uneven: false}),
    ];

    expect(chooseBestQuestion(candidates, questions, new Set())?.id).toBe('balanced');
  });

  it('verwendet bei Gleichstand stabil die Datenreihenfolge', () => {
    const questions = [question('first'), question('second')];
    const candidates = [
      fish('a', {first: true, second: false}),
      fish('b', {first: false, second: true}),
    ];

    expect(chooseBestQuestion(candidates, questions, new Set())?.id).toBe('first');
  });

  it('stellt keine Frage doppelt', () => {
    const questions = [question('one'), question('two')];
    const candidates = [
      fish('a', {one: true, two: true}),
      fish('b', {one: false, two: true}),
      fish('c', {one: false, two: false}),
    ];
    const engine = new FishinatorEngine(candidates, questions);

    const first = engine.start();
    const second = engine.answer(false);

    expect(first.currentQuestion?.id).not.toBe(second.currentQuestion?.id);
    expect(second.askedQuestionIds).toEqual([first.currentQuestion?.id]);
  });

  it('endet bei einem eindeutigen Treffer', () => {
    const engine = new FishinatorEngine(
        [fish('a', {one: true}), fish('b', {one: false})],
        [question('one')],
    );

    engine.start();
    const result = engine.answer(true);
    expect(result.finishReason).toBe('exact-match');
    expect(result.candidates.map((entry) => entry.id)).toEqual(['a']);
  });

  it('endet bei nicht unterscheidbaren Profilen', () => {
    const engine = new FishinatorEngine(
        [fish('a', {one: true}), fish('b', {one: true})],
        [question('one')],
    );

    const result = engine.start();
    expect(result.finishReason).toBe('indistinguishable');
    expect(result.candidates).toHaveLength(2);
  });

  it('beendet die Runde nach exakt 20 Antworten', () => {
    const questions = Array.from({length: 21}, (_, index) => question(`q${index}`));
    const candidates = Array.from({length: 22}, (_, fishIndex) =>
        fish(
            `fish${fishIndex}`,
            Object.fromEntries(
                questions.map((entry, questionIndex) => [entry.feature, fishIndex === questionIndex]),
            ),
        ),
    );
    const engine = new FishinatorEngine(candidates, questions, 20);

    let snapshot = engine.start();
    while (snapshot.phase === 'asking') snapshot = engine.answer(false);

    expect(snapshot.answeredCount).toBe(20);
    expect(snapshot.finishReason).toBe('question-limit');
    expect(snapshot.candidates).toHaveLength(2);
  });

  it('setzt eine Runde vollständig zurück', () => {
    const engine = new FishinatorEngine(
        [fish('a', {one: true}), fish('b', {one: false})],
        [question('one')],
    );
    engine.start();
    engine.answer(true);

    expect(engine.reset()).toEqual({
      phase: 'idle',
      currentQuestion: null,
      candidates: [],
      answeredCount: 0,
      askedQuestionIds: [],
      finishReason: null,
    });
  });
});
