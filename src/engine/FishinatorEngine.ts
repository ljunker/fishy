import type {Answer, EngineSnapshot, FinishReason, Fish, Question,} from '../models/types';

export const DEFAULT_MAX_QUESTIONS = 30;

export function filterCandidates(
    candidates: Fish[],
    question: Question,
    answer: Answer,
): Fish[] {
  if (answer === null) return [...candidates];

  const scope = question.appliesToFishIds
      ? new Set(question.appliesToFishIds)
      : null;
  return candidates.filter((fish) => {
    if (scope && !scope.has(fish.id)) return true;
    return fish.features[question.feature] === answer;
  });
}

export function finishReasonFor(
    candidates: Fish[],
    answeredCount: number,
    maxQuestions: number,
): FinishReason | null {
  if (candidates.length === 0) return 'no-match';
  if (candidates.length === 1) return 'exact-match';
  if (answeredCount >= maxQuestions) return 'question-limit';
  return null;
}

export function chooseBestQuestion(
    candidates: Fish[],
    questions: Question[],
    alreadyAsked: ReadonlySet<string>,
): Question | null {
  const choose = (requireFullScope: boolean) => {
    let bestQuestion: Question | null = null;
    let bestScore = 0;

    for (const question of questions) {
      if (alreadyAsked.has(question.id)) continue;

      const scope = question.appliesToFishIds
          ? new Set(question.appliesToFishIds)
          : null;
      const applicableCandidates = scope
          ? candidates.filter((fish) => scope.has(fish.id))
          : candidates;

      if (requireFullScope && applicableCandidates.length !== candidates.length) continue;

      const yesCount = applicableCandidates.reduce(
          (count, fish) => count + Number(fish.features[question.feature]),
          0,
      );
      const noCount = applicableCandidates.length - yesCount;
      const score = Math.min(yesCount, noCount);

      // Strictly greater preserves source order as the deterministic tie-breaker.
      if (score > bestScore) {
        bestScore = score;
        bestQuestion = question;
      }
    }

    return bestQuestion;
  };

  // Follow the original key while possible. After an unknown answer has left
  // multiple branches open, use a scoped question without excluding candidates
  // from branches for which that question does not apply.
  return choose(true) ?? choose(false);
}

export class FishinatorEngine {
  readonly #fish: Fish[];
  readonly #questions: Question[];
  readonly #maxQuestions: number;
  #snapshot: EngineSnapshot;

  constructor(
      fish: Fish[],
      questions: Question[],
      maxQuestions = DEFAULT_MAX_QUESTIONS,
  ) {
    if (!Number.isInteger(maxQuestions) || maxQuestions < 1) {
      throw new Error('maxQuestions muss eine positive ganze Zahl sein.');
    }

    this.#fish = [...fish];
    this.#questions = [...questions];
    this.#maxQuestions = maxQuestions;
    this.#snapshot = this.#idleSnapshot();
  }

  start(): EngineSnapshot {
    this.#snapshot = {
      phase: 'asking',
      currentQuestion: null,
      candidates: [...this.#fish],
      answeredCount: 0,
      askedQuestionIds: [],
      finishReason: null,
    };
    this.#advance();
    return this.getSnapshot();
  }

  answer(answer: Answer): EngineSnapshot {
    if (this.#snapshot.phase !== 'asking' || !this.#snapshot.currentQuestion) {
      throw new Error('Es gibt aktuell keine Frage, die beantwortet werden kann.');
    }

    const question = this.#snapshot.currentQuestion;
    this.#snapshot = {
      ...this.#snapshot,
      currentQuestion: null,
      candidates: filterCandidates(this.#snapshot.candidates, question, answer),
      answeredCount: this.#snapshot.answeredCount + 1,
      askedQuestionIds: [...this.#snapshot.askedQuestionIds, question.id],
    };
    this.#advance();
    return this.getSnapshot();
  }

  reset(): EngineSnapshot {
    this.#snapshot = this.#idleSnapshot();
    return this.getSnapshot();
  }

  getSnapshot(): EngineSnapshot {
    return {
      ...this.#snapshot,
      candidates: [...this.#snapshot.candidates],
      askedQuestionIds: [...this.#snapshot.askedQuestionIds],
    };
  }

  #advance(): void {
    const reason = finishReasonFor(
        this.#snapshot.candidates,
        this.#snapshot.answeredCount,
        this.#maxQuestions,
    );

    if (reason) {
      this.#finish(reason);
      return;
    }

    const nextQuestion = chooseBestQuestion(
        this.#snapshot.candidates,
        this.#questions,
        new Set(this.#snapshot.askedQuestionIds),
    );

    if (!nextQuestion) {
      this.#finish('indistinguishable');
      return;
    }

    this.#snapshot = {
      ...this.#snapshot,
      phase: 'asking',
      currentQuestion: nextQuestion,
    };
  }

  #finish(reason: FinishReason): void {
    this.#snapshot = {
      ...this.#snapshot,
      phase: 'finished',
      currentQuestion: null,
      finishReason: reason,
    };
  }

  #idleSnapshot(): EngineSnapshot {
    return {
      phase: 'idle',
      currentQuestion: null,
      candidates: [],
      answeredCount: 0,
      askedQuestionIds: [],
      finishReason: null,
    };
  }
}
