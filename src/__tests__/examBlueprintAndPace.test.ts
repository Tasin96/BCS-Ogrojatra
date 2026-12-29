import { describe, expect, it } from 'vitest';
import { buildProportionalBlueprint } from '../lib/examBlueprint';
import { calculateStudyPace } from '../lib/studyPace';
import { EXAM_SUBJECTS_REFERENCE } from '../data/examCatalog';
import type { QuestionItem } from '../types/domain';

function makeQuestion(id: string, subjectId: string): QuestionItem {
  return {
    id,
    subjectId,
    topicNodeId: null,
    questionType: 'practice',
    examYearLabel: 'Test',
    difficulty: 'medium',
    promptBn: id,
    promptEn: id,
    options: [
      { bn: 'A', en: 'A' },
      { bn: 'B', en: 'B' },
      { bn: 'C', en: 'C' },
      { bn: 'D', en: 'D' },
    ],
    correctOptionIndex: 0,
    explanationBn: 'exp',
    explanationEn: 'exp',
    sourceLabel: 'src',
    sourceUrl: null,
    isSample: false,
    updatedAt: '2026-12-30T00:00:00.000Z',
  };
}

const prelimSubjects = EXAM_SUBJECTS_REFERENCE.filter((s) => s.stageId === 'preliminary');

describe('buildProportionalBlueprint', () => {
  it('apportions exact BCS marks when pools are sufficient (30/30/25/25/20/15/15/15/15/10)', () => {
    const questions: QuestionItem[] = [];
    for (const s of prelimSubjects) {
      for (let i = 0; i < 40; i += 1) {
        questions.push(makeQuestion(`${s.id}-${i}`, s.id));
      }
    }
    const result = buildProportionalBlueprint(questions, prelimSubjects, 200, () => 0.42);
    expect(result.selected).toHaveLength(200);
    expect(result.shortfall).toBe(0);
    expect(new Set(result.selected.map((q) => q.id)).size).toBe(200);

    for (const alloc of result.allocations) {
      const marks = prelimSubjects.find((s) => s.id === alloc.subjectId)!.marks;
      expect(alloc.target).toBe(marks);
      expect(alloc.actual).toBe(marks);
    }
  });

  it('redistributes unfilled seats without duplicates when one subject pool is small', () => {
    const questions: QuestionItem[] = [];
    for (const s of prelimSubjects) {
      const count = s.id === 'subj-bangla' ? 2 : 30;
      for (let i = 0; i < count; i += 1) {
        questions.push(makeQuestion(`${s.id}-${i}`, s.id));
      }
    }
    const result = buildProportionalBlueprint(questions, prelimSubjects, 100, () => 0.5);
    expect(result.selected).toHaveLength(100);
    expect(result.shortfall).toBe(0);
    expect(new Set(result.selected.map((q) => q.id)).size).toBe(100);
    const banglaAlloc = result.allocations.find((a) => a.subjectId === 'subj-bangla');
    expect(banglaAlloc?.actual).toBe(2);
  });

  it('handles empty pools and shortfall gracefully', () => {
    expect(buildProportionalBlueprint([], prelimSubjects, 50).selected).toHaveLength(0);
    expect(buildProportionalBlueprint([], prelimSubjects, 50).shortfall).toBe(50);
    const tiny = [makeQuestion('q1', 'subj-bangla'), makeQuestion('q2', 'subj-english')];
    const res = buildProportionalBlueprint(tiny, prelimSubjects, 10, () => 0.1);
    expect(res.selected).toHaveLength(2);
    expect(res.shortfall).toBe(8);
  });
});

describe('calculateStudyPace', () => {
  it('computes realistic buffered daily targets for upcoming exam dates', () => {
    const plan = calculateStudyPace({
      daysLeft: 100,
      remainingSubtopics: 49,
      totalQuestions: 268,
      dueFlashcards: 100,
    });
    expect(plan.mode).toBe('normal');
    expect(plan.dailyTopics).toBe(1);
    expect(plan.dailyMcqs).toBe(5);
    expect(plan.dailyFlashcards).toBe(5);
  });

  it('handles zero or negative days left safely without division by zero', () => {
    const plan = calculateStudyPace({
      daysLeft: 0,
      remainingSubtopics: 10,
      totalQuestions: 200,
      dueFlashcards: 50,
    });
    expect(plan.mode).toBe('final_revision');
    expect(plan.dailyTopics).toBe(3);
    expect(plan.dailyMcqs).toBe(50);
  });

  it('switches to complete mode when all syllabus subtopics are finished', () => {
    const plan = calculateStudyPace({
      daysLeft: 30,
      remainingSubtopics: 0,
      totalQuestions: 200,
      dueFlashcards: 0,
    });
    expect(plan.mode).toBe('complete');
    expect(plan.dailyTopics).toBe(0);
    expect(plan.dailyMcqs).toBeGreaterThanOrEqual(10);
  });
});
