import type { DailyTask, DashboardSnapshot, UserProfile } from '../../types/domain';
import { getTodayIsoDate } from '../../lib/format';
import {
  createSampleProfile,
  createSampleTasks,
  SAMPLE_EXAM_STAGES,
  SAMPLE_EXAM_SUBJECTS,
  SAMPLE_NOTICES,
  SAMPLE_STREAK,
  SAMPLE_SUBJECT_PROGRESS,
  SAMPLE_TEST_ATTEMPTS,
} from '../sampleSeed';
import type { CreateTaskInput, DashboardRepository, UpdateProfileInput } from './types';

const TASKS_STORAGE_KEY = 'bcs_ogrojatra_demo_tasks_v1';
const PROFILE_STORAGE_KEY = 'bcs_ogrojatra_demo_profile_v1';

function readJson<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback();
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted webviews
  }
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadDemoProfile(): UserProfile {
  return readJson<UserProfile>(PROFILE_STORAGE_KEY, () => {
    const profile = createSampleProfile();
    writeJson(PROFILE_STORAGE_KEY, profile);
    return profile;
  });
}

export function saveDemoProfile(profile: UserProfile): void {
  writeJson(PROFILE_STORAGE_KEY, profile);
}

/**
 * LocalStorage-backed repository used strictly in Demo Preview mode
 * (when Supabase is not yet connected or user clicks "Explore in Demo Preview Mode").
 */
export class LocalDemoRepository implements DashboardRepository {
  readonly mode = 'demo' as const;

  async getDashboardSnapshot(_userId: string): Promise<DashboardSnapshot> {
    const tasks = readJson<DailyTask[]>(TASKS_STORAGE_KEY, () => {
      const initial = createSampleTasks();
      writeJson(TASKS_STORAGE_KEY, initial);
      return initial;
    });

    return {
      stages: SAMPLE_EXAM_STAGES,
      subjects: SAMPLE_EXAM_SUBJECTS,
      progress: SAMPLE_SUBJECT_PROGRESS,
      tasks,
      attempts: SAMPLE_TEST_ATTEMPTS,
      streak: SAMPLE_STREAK,
      notices: SAMPLE_NOTICES,
      usesSampleData: true,
    };
  }

  async createTask(userId: string, input: CreateTaskInput): Promise<DailyTask> {
    const tasks = readJson<DailyTask[]>(TASKS_STORAGE_KEY, createSampleTasks);
    const now = new Date().toISOString();
    const nextTask: DailyTask = {
      id: createId(),
      userId,
      subjectId: input.subjectId,
      title: input.title,
      priority: input.priority,
      dueDate: getTodayIsoDate(),
      isCompleted: false,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    writeJson(TASKS_STORAGE_KEY, [nextTask, ...tasks]);
    return nextTask;
  }

  async toggleTask(_userId: string, taskId: string, isCompleted: boolean): Promise<DailyTask> {
    const tasks = readJson<DailyTask[]>(TASKS_STORAGE_KEY, createSampleTasks);
    const index = tasks.findIndex((item) => item.id === taskId);
    if (index === -1 || !tasks[index]) {
      throw new Error('Task not found');
    }
    const now = new Date().toISOString();
    const updated: DailyTask = {
      ...tasks[index],
      isCompleted,
      completedAt: isCompleted ? now : null,
      updatedAt: now,
    };
    const nextList = [...tasks];
    nextList[index] = updated;
    writeJson(TASKS_STORAGE_KEY, nextList);
    return updated;
  }

  async deleteTask(_userId: string, taskId: string): Promise<void> {
    const tasks = readJson<DailyTask[]>(TASKS_STORAGE_KEY, createSampleTasks);
    const nextList = tasks.filter((item) => item.id !== taskId);
    writeJson(TASKS_STORAGE_KEY, nextList);
  }

  async updateProfile(_userId: string, input: UpdateProfileInput): Promise<Partial<UserProfile>> {
    const current = loadDemoProfile();
    const updated: UserProfile = {
      ...current,
      fullName: input.fullName,
      targetBcsLabel: input.targetBcsLabel,
      targetExamDate: input.targetExamDate,
      updatedAt: new Date().toISOString(),
    };
    saveDemoProfile(updated);
    return updated;
  }

  resetDemoData(): void {
    writeJson(TASKS_STORAGE_KEY, createSampleTasks());
    writeJson(PROFILE_STORAGE_KEY, createSampleProfile());
  }
}
