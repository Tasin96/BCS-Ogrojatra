export interface StudyPaceInput {
  daysLeft: number;
  remainingSubtopics: number;
  totalQuestions: number;
  dueFlashcards: number;
}

export interface StudyPacePlan {
  mode: 'normal' | 'final_revision' | 'complete';
  dailyTopics: number;
  dailyMcqs: number;
  dailyFlashcards: number;
}

/**
 * Pure daily study pace calculator anchored to the candidate's target BCS exam date.
 * Keeps daily recommendations realistic and never divides by zero.
 */
export function calculateStudyPace(input: StudyPaceInput): StudyPacePlan {
  const days = Math.floor(input.daysLeft);
  const subtopics = Math.max(0, Math.floor(input.remainingSubtopics));
  const questions = Math.max(0, Math.floor(input.totalQuestions));
  const cards = Math.max(0, Math.floor(input.dueFlashcards));

  if (days <= 0) {
    return {
      mode: 'final_revision',
      dailyTopics: Math.min(subtopics, 3),
      dailyMcqs: Math.min(questions, 50),
      dailyFlashcards: Math.min(cards, 25),
    };
  }

  if (subtopics === 0) {
    return {
      mode: 'complete',
      dailyTopics: 0,
      dailyMcqs: Math.max(10, Math.min(questions, Math.ceil(questions / Math.min(days, 14)))),
      dailyFlashcards: cards > 0 ? Math.max(5, Math.ceil(cards / Math.min(days, 7))) : 0,
    };
  }

  // Reserve ~15% buffer before exam day for full mocks & revision when >= 20 days remain
  const effectiveDays = days >= 20 ? Math.max(1, Math.floor(days * 0.85)) : days;

  return {
    mode: 'normal',
    dailyTopics: Math.max(1, Math.ceil(subtopics / effectiveDays)),
    dailyMcqs: Math.max(5, Math.min(60, Math.ceil(questions / effectiveDays))),
    dailyFlashcards: cards > 0 ? Math.max(5, Math.min(40, Math.ceil(cards / effectiveDays))) : 0,
  };
}
