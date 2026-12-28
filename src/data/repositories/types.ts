import type {
  DailyTask,
  DashboardSnapshot,
  TaskPriority,
  UserProfile,
} from '../../types/domain';

export interface CreateTaskInput {
  title: string;
  subjectId: string | null;
  priority: TaskPriority;
}

export interface UpdateProfileInput {
  fullName: string;
  targetBcsLabel: string;
  targetExamDate: string | null;
}

/**
 * Clean Architecture boundary (Repository Pattern + DIP).
 * UI components depend on this interface, never directly on Supabase or localStorage.
 */
export interface DashboardRepository {
  readonly mode: 'supabase' | 'demo';
  getDashboardSnapshot(userId: string): Promise<DashboardSnapshot>;
  createTask(userId: string, input: CreateTaskInput): Promise<DailyTask>;
  toggleTask(userId: string, taskId: string, isCompleted: boolean): Promise<DailyTask>;
  deleteTask(userId: string, taskId: string): Promise<void>;
  updateProfile(userId: string, input: UpdateProfileInput): Promise<Partial<UserProfile>>;
  resetDemoData?(): void;
}
