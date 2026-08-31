import type {FishDetail, GfiStatus} from './models/types';

const frequencyRank: Partial<Record<GfiStatus, number>> = {
  'sehr häufig': 0,
  häufig: 1,
  'mäßig häufig': 2,
  selten: 3,
  'sehr selten': 4,
  'extrem selten': 5,
};

function getFrequencyRank(statuses: readonly GfiStatus[] | undefined): number {
  if (statuses?.includes('ausgestorben')) return 7;

  const ranks = statuses
      ?.map((status) => frequencyRank[status])
      .filter((rank): rank is number => rank !== undefined);

  // „unbekannt“, ausschließlich „nichtheimisch“ und fehlende Angaben
  // lassen keine belastbare Häufigkeitssortierung zu.
  return ranks?.length ? Math.min(...ranks) : 6;
}

export function sortProfilesByFrequency<T extends {detail: FishDetail}>(
    profiles: readonly T[],
): T[] {
  return profiles
      .map((profile, index) => ({profile, index}))
      .sort((left, right) =>
        getFrequencyRank(left.profile.detail.gfiStatuses) -
          getFrequencyRank(right.profile.detail.gfiStatuses) ||
        left.index - right.index,
      )
      .map(({profile}) => profile);
}
