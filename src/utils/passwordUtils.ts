export interface PasswordStrengthChecks {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
  noSpaces: boolean;
}

export interface PasswordStrengthResult {
  checks: PasswordStrengthChecks;
  score: number; // 0 to 5
  isValid: boolean;
  label: string;
  colorClass: string;
  errorMessage: string | null;
}

export const STRONG_PASSWORD_MIN_LENGTH = 8;

export const STRONG_PASSWORD_REQUIREMENTS_HINT =
  'يجب أن تتكون كلمة المرور من 8 خانات على الأقل وتحتوي على حرف كبير (A-Z)، وحرف صغير (a-z)، ورقم (0-9)، ورمز خاص مثل (!@#$%).';

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const value = password || '';
  const checks: PasswordStrengthChecks = {
    minLength: value.length >= STRONG_PASSWORD_MIN_LENGTH,
    hasUppercase: /[A-Z]/.test(value),
    hasLowercase: /[a-z]/.test(value),
    hasNumber: /\d/.test(value),
    hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(value),
    noSpaces: value.length > 0 && !/\s/.test(value),
  };

  const criteriaScore =
    (checks.minLength ? 1 : 0) +
    (checks.hasUppercase ? 1 : 0) +
    (checks.hasLowercase ? 1 : 0) +
    (checks.hasNumber ? 1 : 0) +
    (checks.hasSpecial ? 1 : 0);

  const isValid =
    checks.minLength &&
    checks.hasUppercase &&
    checks.hasLowercase &&
    checks.hasNumber &&
    checks.hasSpecial &&
    checks.noSpaces;

  let label = 'ضعيفة جداً';
  let colorClass = 'text-rose-500';
  if (value.length > 0) {
    if (!checks.noSpaces) {
      label = 'تحتوي مسافات غير مسموحة';
      colorClass = 'text-rose-500';
    } else if (criteriaScore <= 1) {
      label = 'ضعيفة جداً';
      colorClass = 'text-rose-500';
    } else if (criteriaScore === 2) {
      label = 'ضعيفة';
      colorClass = 'text-orange-500';
    } else if (criteriaScore === 3 || criteriaScore === 4) {
      label = 'متوسطة';
      colorClass = 'text-amber-500';
    } else if (criteriaScore === 5 && value.length >= 12) {
      label = 'قوية جداً';
      colorClass = 'text-emerald-500';
    } else if (criteriaScore === 5) {
      label = 'قوية';
      colorClass = 'text-emerald-500';
    }
  }

  let errorMessage: string | null = null;
  if (!isValid) {
    if (!value) {
      errorMessage = 'يرجى إدخال كلمة مرور قوية.';
    } else if (!checks.noSpaces) {
      errorMessage = 'يجب ألا تحتوي كلمة المرور على مسافات.';
    } else {
      const missing: string[] = [];
      if (!checks.minLength) missing.push(`${STRONG_PASSWORD_MIN_LENGTH} خانات على الأقل`);
      if (!checks.hasUppercase) missing.push('حرف كبير (A-Z)');
      if (!checks.hasLowercase) missing.push('حرف صغير (a-z)');
      if (!checks.hasNumber) missing.push('رقم (0-9)');
      if (!checks.hasSpecial) missing.push('رمز خاص (!@#$%)');
      errorMessage = `كلمة المرور ضعيفة: يلزم أن تحتوي على ${missing.join('، ')}.`;
    }
  }

  return {
    checks,
    score: criteriaScore,
    isValid,
    label,
    colorClass,
    errorMessage,
  };
}

function getRandomInt(max: number): number {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

export function generateStrongPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghjkmnpqrstuvwxyz';
  const digits = '23456789';
  const specials = '!@#$%&*?';
  const all = upper + lower + digits + specials;

  const targetLength = Math.max(length, STRONG_PASSWORD_MIN_LENGTH);
  const chars: string[] = [
    upper.charAt(getRandomInt(upper.length)),
    lower.charAt(getRandomInt(lower.length)),
    digits.charAt(getRandomInt(digits.length)),
    specials.charAt(getRandomInt(specials.length)),
  ];

  while (chars.length < targetLength) {
    chars.push(all.charAt(getRandomInt(all.length)));
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}
