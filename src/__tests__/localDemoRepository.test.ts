import { beforeEach, describe, expect, it } from 'vitest';
import { LocalDemoRepository } from '../data/repositories/localDemoRepository';
import { DEMO_USER_ID } from '../data/sampleSeed';

describe('LocalDemoRepository & exam structure integrity', () => {
  const repo = new LocalDemoRepository();

  beforeEach(() => {
    localStorage.clear();
  });

  it('provides exact BCS exam stages and Preliminary marks summing to 200', async () => {
    const snap = await repo.getDashboardSnapshot(DEMO_USER_ID);
    const prelim = snap.stages.find((s) => s.id === 'preliminary');
    const written = snap.stages.find((s) => s.id === 'written_general');
    const viva = snap.stages.find((s) => s.id === 'viva');

    expect(prelim?.totalMarks).toBe(200);
    expect(prelim?.totalQuestions).toBe(200);
    expect(prelim?.durationMinutes).toBe(120);
    expect(prelim?.negativeMarkPerWrong).toBe(0.5);
    expect(written?.totalMarks).toBe(900);
    expect(viva?.totalMarks).toBe(100);

    const prelimSubjects = snap.subjects.filter((s) => s.stageId === 'preliminary');
    expect(prelimSubjects).toHaveLength(10);
    const totalMarks = prelimSubjects.reduce((sum, s) => sum + s.marks, 0);
    expect(totalMarks).toBe(200);
    expect(snap.usesSampleData).toBe(true);
  });

  it('supports creating, toggling, and deleting daily tasks', async () => {
    const created = await repo.createTask(DEMO_USER_ID, {
      title: 'Test daily task',
      subjectId: 'subj-ict',
      priority: 'high',
    });
    expect(created.isCompleted).toBe(false);

    const toggled = await repo.toggleTask(DEMO_USER_ID, created.id, true);
    expect(toggled.isCompleted).toBe(true);
    expect(toggled.completedAt).not.toBeNull();

    await repo.deleteTask(DEMO_USER_ID, created.id);
    const after = await repo.getDashboardSnapshot(DEMO_USER_ID);
    expect(after.tasks.some((task) => task.id === created.id)).toBe(false);
  });

  it('throws when toggling a non-existent task', async () => {
    await expect(repo.toggleTask(DEMO_USER_ID, 'missing-id', true)).rejects.toThrow('Task not found');
  });
});
