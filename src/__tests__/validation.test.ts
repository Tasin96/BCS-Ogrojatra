import { describe, expect, it } from 'vitest';
import { createTaskSchema, resetPasswordSchema, signInSchema, signUpSchema, updateProfileSchema } from '../lib/validation';

describe('validation schemas', () => {
  it('validates sign-in inputs', () => {
    expect(signInSchema.safeParse({ email: '', password: '' }).success).toBe(false);
    expect(signInSchema.safeParse({ email: 'bad', password: 'secret' }).success).toBe(false);
    expect(signInSchema.safeParse({ email: 'user@example.com', password: '123' }).success).toBe(false);
    expect(signInSchema.safeParse({ email: 'user@example.com', password: 'secret' }).success).toBe(true);
  });

  it('enforces password confirmation and max length on sign-up', () => {
    const mismatched = signUpSchema.safeParse({
      fullName: 'Tasin',
      email: 'tasin@example.com',
      password: 'Password123',
      confirmPassword: 'Password456',
      targetBcsLabel: '47th BCS',
    });
    expect(mismatched.success).toBe(false);

    const valid = signUpSchema.safeParse({
      fullName: 'তাসিন আহমেদ',
      email: 'tasin@example.com',
      password: 'Password123',
      confirmPassword: 'Password123',
      targetBcsLabel: '৪৭তম বিসিএস',
    });
    expect(valid.success).toBe(true);
  });

  it('validates password reset length bounds and confirmation match', () => {
    expect(resetPasswordSchema.safeParse({ password: 'short', confirmPassword: 'short' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: 'a'.repeat(129), confirmPassword: 'a'.repeat(129) }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: 'Password123', confirmPassword: 'Password456' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: 'Password123', confirmPassword: 'Password123' }).success).toBe(true);
  });

  it('enforces task boundaries', () => {
    expect(createTaskSchema.safeParse({ title: 'a', subjectId: null, priority: 'low' }).success).toBe(false);
    expect(
      createTaskSchema.safeParse({ title: 'x'.repeat(181), subjectId: null, priority: 'high' }).success,
    ).toBe(false);
    expect(
      createTaskSchema.safeParse({ title: 'বাংলা ব্যাকরণ রিভিশন', subjectId: 'subj-bangla', priority: 'high' }).success,
    ).toBe(true);
  });

  it('validates profile date format', () => {
    expect(
      updateProfileSchema.safeParse({ fullName: 'AB', targetBcsLabel: '', targetExamDate: '' }).success,
    ).toBe(true);
    expect(
      updateProfileSchema.safeParse({ fullName: 'AB', targetBcsLabel: '', targetExamDate: '29/12/2026' }).success,
    ).toBe(false);
    expect(
      updateProfileSchema.safeParse({ fullName: 'AB', targetBcsLabel: '', targetExamDate: '2027-06-15' }).success,
    ).toBe(true);
  });
});
