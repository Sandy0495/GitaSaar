export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password || password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' };
  }
  if (!/[A-Za-z]/.test(password)) {
    return { valid: false, error: 'Password must include at least one letter' };
  }
  if (!/\d/.test(password)) {
    return { valid: false, error: 'Password must include at least one number' };
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password)) {
    return { valid: false, error: 'Password must include at least one special character' };
  }
  return { valid: true };
}

export const PASSWORD_HINT =
  'Use 8+ characters with letters, numbers and special characters (e.g. Gita@123)';
