import { isEmail } from '../../../lib/validation';

export const NAME_MIN = 2;
export const NAME_MAX = 30;

export function nameError(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return 'Enter your name';
  if (trimmed.length < NAME_MIN) return `Use at least ${NAME_MIN} characters`;
  if (trimmed.length > NAME_MAX) return `Use at most ${NAME_MAX} characters`;
  return undefined;
}

export function emailError(email: string): string | undefined {
  if (!email.trim()) return 'Enter your email';
  if (!isEmail(email)) return 'Enter a valid email';
  return undefined;
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
