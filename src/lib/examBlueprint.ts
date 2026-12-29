import type { ExamSubject, QuestionItem } from '../types/domain';

export interface BlueprintAllocation {
  subjectId: string;
  target: number;
  actual: number;
}

export interface BlueprintResult {
  selected: QuestionItem[];
  allocations: BlueprintAllocation[];
  shortfall: number;
}

function shuffleInPlace<T>(items: T[], rng: () => number): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = items[i]!;
    items[i] = items[j]!;
    items[j] = tmp;
  }
  return items;
}

/**
 * Samples a proportional BCS Preliminary exam matching DB-driven subject marks
 * using the Largest Remainder (Hamilton) apportionment method.
 *
 * Complexity: O(N + S log S) where N = questions.length and S = subjects.length.
 * Guarantees: zero duplicate questions; gracefully redistributes unfilled quotas
 * to subjects with spare questions when any subject pool is smaller than its target.
 */
export function buildProportionalBlueprint(
  questions: readonly QuestionItem[],
  prelimSubjects: readonly ExamSubject[],
  targetCount: number,
  rng: () => number = Math.random,
): BlueprintResult {
  const safeTarget = Math.max(0, Math.floor(targetCount));
  if (safeTarget === 0 || questions.length === 0 || prelimSubjects.length === 0) {
    return { selected: [], allocations: [], shortfall: safeTarget };
  }

  const effectiveTarget = Math.min(safeTarget, questions.length);
  const poolBySubject = new Map<string, QuestionItem[]>();
  for (const subj of prelimSubjects) {
    poolBySubject.set(subj.id, []);
  }
  for (const q of questions) {
    const bucket = poolBySubject.get(q.subjectId);
    if (bucket) {
      bucket.push(q);
    }
  }
  for (const bucket of poolBySubject.values()) {
    shuffleInPlace(bucket, rng);
  }

  const totalMarks = prelimSubjects.reduce((sum, s) => sum + Math.max(0, s.marks), 0);
  const fallbackWeight = totalMarks === 0 ? 1 : 0;
  const weightSum = totalMarks === 0 ? prelimSubjects.length : totalMarks;

  // Step 1: Hamilton apportionment to derive ideal integer targets summing to effectiveTarget
  const quotas = prelimSubjects.map((s) => {
    const raw = ((totalMarks === 0 ? fallbackWeight : Math.max(0, s.marks)) / weightSum) * effectiveTarget;
    const base = Math.floor(raw);
    return { subjectId: s.id, base, remainder: raw - base, target: base };
  });

  let remainderSeats = effectiveTarget - quotas.reduce((sum, q) => sum + q.base, 0);
  const sortedByRemainder = [...quotas].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < sortedByRemainder.length && remainderSeats > 0; i += 1) {
    sortedByRemainder[i]!.target += 1;
    remainderSeats -= 1;
  }

  // Step 2: Assign up to each subject's available pool, collecting surplus seats
  const takenBySubject = new Map<string, number>();
  const selected: QuestionItem[] = [];
  let surplusSeats = 0;

  for (const q of quotas) {
    const bucket = poolBySubject.get(q.subjectId) ?? [];
    const take = Math.min(q.target, bucket.length);
    takenBySubject.set(q.subjectId, take);
    for (let i = 0; i < take; i += 1) {
      selected.push(bucket[i]!);
    }
    if (take < q.target) {
      surplusSeats += q.target - take;
    }
  }

  // Step 3: Redistribute surplus seats fairly round-robin across subjects with remaining questions
  if (surplusSeats > 0) {
    const sparePool: QuestionItem[] = [];
    for (const s of prelimSubjects) {
      const bucket = poolBySubject.get(s.id) ?? [];
      const already = takenBySubject.get(s.id) ?? 0;
      for (let i = already; i < bucket.length; i += 1) {
        sparePool.push(bucket[i]!);
      }
    }
    shuffleInPlace(sparePool, rng);
    const fillCount = Math.min(surplusSeats, sparePool.length);
    for (let i = 0; i < fillCount; i += 1) {
      const item = sparePool[i]!;
      selected.push(item);
      takenBySubject.set(item.subjectId, (takenBySubject.get(item.subjectId) ?? 0) + 1);
    }
  }

  shuffleInPlace(selected, rng);

  const allocations: BlueprintAllocation[] = quotas.map((q) => ({
    subjectId: q.subjectId,
    target: q.target,
    actual: takenBySubject.get(q.subjectId) ?? 0,
  }));

  return {
    selected,
    allocations,
    shortfall: Math.max(0, safeTarget - selected.length),
  };
}
