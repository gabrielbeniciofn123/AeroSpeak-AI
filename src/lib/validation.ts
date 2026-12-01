import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(12)
  .max(128)
  .regex(/[A-Za-z]/)
  .regex(/[0-9]/);
export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(200));
export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1).max(128) });
export const signupSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    accepted: z.literal(true),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "password-mismatch",
  });
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  experience: z.enum(["student", "private", "commercial", "airline"]),
  english: z.enum(["beginner", "intermediate", "advanced"]),
  target: z.union([z.literal(4), z.literal(5), z.literal(6)]),
  objective: z.enum(["first-assessment", "renewal", "international", "confidence"]),
  assessmentDate: z.union([z.literal(""), z.iso.date()]),
  weeklyHours: z.number().int().min(1).max(20),
  onboarded: z.boolean(),
});
export const preferencesSchema = z
  .object({
    locale: z.enum(["pt", "en"]).optional(),
    theme: z.enum(["light", "dark"]).optional(),
    sidebarCollapsed: z.boolean().optional(),
    notifications: z.boolean().optional(),
    savedQuestions: z.array(z.uuid()).max(500).optional(),
  })
  .strict();
export const activitySchema = z
  .object({
    title: z.object({
      pt: z.string().trim().min(1).max(160),
      en: z.string().trim().min(1).max(160),
    }),
    category: z.enum(["speaking", "listening", "vocabulary", "review"]),
    day: z.number().int().min(0).max(6),
    duration: z.number().int().min(1).max(180),
    href: z
      .string()
      .regex(/^\/dashboard\/(examiner|listening|questions|performance)(\?mode=[a-z0-9-]+)?$/),
  })
  .strict();
export const progressSchema = z
  .object({ activityId: z.uuid(), week: z.iso.date(), completed: z.boolean() })
  .strict()
  .refine((value) => new Date(value.week + "T12:00:00Z").getUTCDay() === 1, {
    message: "week-must-start-on-monday",
  });
export const examModeSchema = z.enum([
  "complete",
  "part-1",
  "part-2",
  "part-3",
  "part-4",
  "conversation",
  "pronunciation",
  "listening",
  "atc",
]);
export const responseSchema = z
  .object({ sectionId: z.uuid(), questionId: z.uuid(), text: z.string().trim().min(1).max(12000) })
  .strict();
export const finishSchema = z.object({ status: z.enum(["completed", "partial"]) }).strict();
export const deleteAccountSchema = z
  .object({ confirmation: z.literal("EXCLUIR"), password: z.string().min(1).max(128) })
  .strict();
export const resetPasswordSchema = z
  .object({ password: passwordSchema, confirmPassword: z.string() })
  .refine((value) => value.password === value.confirmPassword, { message: "password-mismatch" });
