export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export type RegisterFormErrors = Partial<Record<keyof RegisterFormValues, string>>;
export type LoginFormErrors = Partial<Record<keyof LoginFormValues, string>>;

function byteLength(value: string): number {
  return new TextEncoder().encode(value).length;
}

export function validateName(value: string): string | null {
  const name = value.trim();
  if (!name) return 'Name is required.';
  if (name.length < 2) return 'Name must be at least 2 characters.';
  if (name.length > 50) return 'Name must be at most 50 characters.';
  return null;
}

export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (!email) return 'Email is required.';
  if (email.length > 254) return 'Email must be at most 254 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Email must be a valid email address.';
  }
  return null;
}

export function validateRegisterPassword(value: string): string | null {
  if (!value) return 'Password is required.';
  if (value.length < 8) return 'Password must be at least 8 characters.';
  if (byteLength(value) > 72) return 'Password must be at most 72 bytes long.';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return 'Password must contain at least one letter and one number.';
  }
  return null;
}

export function validateLoginPassword(value: string): string | null {
  if (!value) return 'Password is required.';
  if (byteLength(value) > 72) return 'Password must be at most 72 bytes long.';
  return null;
}

export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};
  const nameError = validateName(values.name);
  const emailError = validateEmail(values.email);
  const passwordError = validateRegisterPassword(values.password);
  if (nameError) errors.name = nameError;
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  return errors;
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};
  const emailError = validateEmail(values.email);
  const passwordError = validateLoginPassword(values.password);
  if (emailError) errors.email = emailError;
  if (passwordError) errors.password = passwordError;
  return errors;
}
