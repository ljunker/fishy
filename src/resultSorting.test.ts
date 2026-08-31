import {describe, expect, it} from 'vitest';
import type {FishDetail} from './models/types';
import {sortProfilesByFrequency} from './resultSorting';

function profile(fishId: string, gfiStatuses?: FishDetail['gfiStatuses']) {
  return {
    fishId,
    detail: {
      fishId,
      description: 'Testbeschreibung',
      characteristics: ['Merkmal eins', 'Merkmal zwei'],
      ...(gfiStatuses ? {gfiStatuses} : {}),
    },
  };
}

describe('Ergebnissortierung', () => {
  it('sortiert häufige Arten vor seltenen und ausgestorbenen', () => {
    const profiles = [
      profile('ausgestorben', ['ausgestorben']),
      profile('ohne-angabe'),
      profile('sehr-selten', ['sehr selten']),
      profile('häufig', ['häufig']),
      profile('nichtheimisch-maessig', ['nichtheimisch', 'mäßig häufig']),
      profile('sehr-haeufig', ['sehr häufig']),
      profile('extrem-selten', ['extrem selten']),
      profile('unbekannt', ['unbekannt']),
    ];

    expect(sortProfilesByFrequency(profiles).map(({fishId}) => fishId)).toEqual([
      'sehr-haeufig',
      'häufig',
      'nichtheimisch-maessig',
      'sehr-selten',
      'extrem-selten',
      'ohne-angabe',
      'unbekannt',
      'ausgestorben',
    ]);
    expect(profiles[0].fishId).toBe('ausgestorben');
  });

  it('behält bei gleicher Häufigkeit die bisherige Reihenfolge bei', () => {
    const profiles = [
      profile('erste-art', ['selten']),
      profile('zweite-art', ['selten']),
      profile('dritte-art', ['selten']),
    ];

    expect(sortProfilesByFrequency(profiles).map(({fishId}) => fishId)).toEqual([
      'erste-art',
      'zweite-art',
      'dritte-art',
    ]);
  });
});
