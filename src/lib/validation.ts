/**
 * Lightweight input validation for trust boundaries (auth forms, server actions).
 * Each validator returns a human-readable error string, or `null` when valid.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) return "Please enter your name.";
  if (trimmed.length > 128) return "That name is too long.";
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email) return "Please enter your email.";
  if (email.length > 320 || !EMAIL_RE.test(email)) {
    return "Please enter a valid email address.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (password.length > 256) return "Password is too long.";
  return null;
}
