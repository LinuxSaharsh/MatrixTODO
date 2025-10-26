export interface PasswordStrength {
  score: number;
  label: string;
  color: string;
}

export function calculatePasswordStrength(password: string): PasswordStrength {
  let score = 0;

  if (!password) {
    return { score: 0, label: '', color: '' };
  }

  // Length check
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;

  // Character variety checks
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  // Map score to strength label
  if (score <= 2) {
    return { score, label: 'Weak', color: 'hsl(var(--destructive))' };
  } else if (score <= 4) {
    return { score, label: 'Medium', color: 'hsl(var(--delegate))' };
  } else {
    return { score, label: 'Strong', color: 'hsl(var(--schedule))' };
  }
}
