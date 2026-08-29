import {describe, expect, it} from 'vitest';
import type {Fish, Question} from '../models/types';
import {
  chooseBestQuestion,
  filterCandidates,
  finishReasonFor,
  FishinatorEngine,
} from './FishinatorEngine';

const reference = [{sourceId: 'test', locator: 'test'}];

function question(id: string, appliesToFishIds?: string[]): Question {
  return {id, text: id, feature: id, appliesToFishIds, sourceRefs: reference};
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

  it('schließt bei „Keine Ahnung“ keine Art aus', () => {
    const q = question('striped');
    const candidates = [fish('Barsch', {striped: true}), fish('Zander', {striped: false})];

    expect(filterCandidates(candidates, q, null)).toEqual(candidates);
  });

  it('behält bei einer Teilfrage Arten außerhalb ihres Geltungsbereichs', () => {
    const q = question('detail', ['a', 'b']);
    const candidates = [
      fish('a', {detail: true}),
      fish('b', {detail: false}),
      fish('outside', {detail: false}),
    ];

    expect(filterCandidates(candidates, q, true).map((entry) => entry.id)).toEqual(['a', 'outside']);
    expect(filterCandidates(candidates, q, false).map((entry) => entry.id)).toEqual(['b', 'outside']);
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

  it('wechselt nach einer unbekannten Antwort in offene Teilzweige', () => {
    const candidates = [
      fish('a', {root: true, left: true, right: false}),
      fish('b', {root: true, left: false, right: false}),
      fish('c', {root: false, left: false, right: true}),
      fish('d', {root: false, left: false, right: false}),
    ];
    const questions = [
      question('root', ['a', 'b', 'c', 'd']),
      question('left', ['a', 'b']),
      question('right', ['c', 'd']),
    ];
    const engine = new FishinatorEngine(candidates, questions);

    const first = engine.start();
    const afterUnknown = engine.answer(null);

    expect(first.currentQuestion?.id).toBe('root');
    expect(afterUnknown.currentQuestion?.id).toBe('left');
    expect(afterUnknown.candidates.map((entry) => entry.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(afterUnknown.askedQuestionIds).toEqual(['root']);
  });

  it('gibt nach dem Fragenlimit bei Unsicherheit mehrere Arten aus', () => {
    const candidates = [
      fish('a', {root: true, left: true}),
      fish('b', {root: true, left: false}),
      fish('c', {root: false, left: false}),
    ];
    const engine = new FishinatorEngine(
        candidates,
        [question('root', ['a', 'b', 'c']), question('left', ['a', 'b'])],
        2,
    );

    engine.start();
    engine.answer(null);
    const result = engine.answer(null);

    expect(result.finishReason).toBe('question-limit');
    expect(result.candidates).toEqual(candidates);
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
