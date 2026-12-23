import { z } from 'zod';

export const searchSchema = z
  .string()
  .trim()
  .max(100, 'Search is limited to 100 characters.')
  .transform((value) => value.replace(/[\u0000-\u001F\u007F]/g, ''));
export const emailSchema = z
  .email()
  .max(254)
  .transform((value) => value.trim().toLowerCase());
export const passwordSchema = z
  .string()
  .min(12, 'Use at least 12 characters.')
  .max(128, 'Password is too long.');
export const signInSchema = z.object({ email: emailSchema, password: passwordSchema });
export type SignInInput = z.infer<typeof signInSchema>;
