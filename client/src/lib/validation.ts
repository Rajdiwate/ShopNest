export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const PASSWORD_MIN = 8;

export function passwordError(value: string): string | undefined {
  if (!value) return 'Enter a password';
  if (value.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters`;
  return undefined;
}

/** Field errors for a form, keyed by field; an empty object means the form is valid. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean);
