import type { LocalizedText, TriviaQuestion } from "@/types/worldtour";

export interface ShuffledTriviaQuestion {
  id: string;
  question: LocalizedText;
  options: LocalizedText[];
  correctIndex: number;
  explanation: LocalizedText;
}

/**
 * Fisher-Yates shuffle (PRD §7.2 anti-cheat) returning a new array.
 */
export function fisherYatesShuffle<T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

/**
 * Shuffles answer option order while preserving the mapped correctIndex.
 */
export function prepareShuffledQuestions(
  questions: readonly TriviaQuestion[],
  rng: () => number = Math.random
): ShuffledTriviaQuestion[] {
  return questions.map((q) => {
    const indexed = q.options.map((text, origIdx) => ({ text, origIdx }));
    const shuffled = fisherYatesShuffle(indexed, rng);
    const correctIndex = shuffled.findIndex(
      (entry) => entry.origIdx === q.correctIndex
    );
    return {
      id: q.id,
      question: q.question,
      options: shuffled.map((entry) => entry.text),
      correctIndex,
      explanation: q.explanation,
    };
  });
}

export function isStampEarned(correctCount: number): boolean {
  return correctCount >= 1;
}

export function isGoldSealEarned(
  correctCount: number,
  totalQuestions: number
): boolean {
  return totalQuestions > 0 && correctCount >= totalQuestions;
}
