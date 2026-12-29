import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().min(1, 'auth.errEmailRequired').email('auth.errEmailInvalid'),
  password: z.string().min(6, 'auth.errPasswordMin'),
});

export const signUpSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'auth.errNameMin')
      .max(120, 'auth.errNameMax'),
    email: z.string().trim().min(1, 'auth.errEmailRequired').email('auth.errEmailInvalid'),
    password: z.string().min(8, 'auth.errPasswordSignupMin').max(128, 'auth.errPasswordMax'),
    confirmPassword: z.string().min(1, 'auth.errConfirmRequired'),
    targetBcsLabel: z.string().trim().max(60, 'auth.errTargetMax').optional().default(''),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errPasswordMismatch',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().min(1, 'auth.errEmailRequired').email('auth.errEmailInvalid'),
});

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'auth.errPasswordSignupMin').max(128, 'auth.errPasswordMax'),
    confirmPassword: z.string().min(1, 'auth.errConfirmRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'auth.errPasswordMismatch',
    path: ['confirmPassword'],
  });

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'tasks.errTitleMin')
    .max(180, 'tasks.errTitleMax'),
  subjectId: z.string().nullable().default(null),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'auth.errNameMin').max(120, 'auth.errNameMax'),
  targetBcsLabel: z.string().trim().max(60, 'auth.errTargetMax'),
  targetExamDate: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value),
      'profile.errDateInvalid',
    ),
});
