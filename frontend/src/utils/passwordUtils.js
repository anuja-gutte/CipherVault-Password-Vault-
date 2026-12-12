// Shared password strength & generator utilities

export function generateStrongPassword(length = 16) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnopqrstuvwxyz";
  const digits = "23456789";
  const symbols = "!@#$%^&*()-_=+[]{}";
  const all = upper + lower + digits + symbols;

  const array = new Uint32Array(length);
  window.crypto.getRandomValues(array);

  const required = [
    upper[array[0] % upper.length],
    lower[array[1] % lower.length],
    digits[array[2] % digits.length],
    symbols[array[3] % symbols.length],
  ];

  const rest = Array.from(array.slice(4), (val) => all[val % all.length]);
  const combined = [...required, ...rest];

  // Fisher-Yates shuffle using crypto random
  const shuffleRand = new Uint32Array(combined.length);
  window.crypto.getRandomValues(shuffleRand);
  for (let i = combined.length - 1; i > 0; i--) {
    const j = shuffleRand[i] % (i + 1);
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }

  return combined.join("");
}

export function evaluatePasswordStrength(password) {
  if (!password) {
    return { score: 0, label: "", color: "transparent", width: "0%" };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  if (score <= 2) {
    return { score, label: "Weak", color: "var(--danger)", width: "33%" };
  }
  if (score <= 3) {
    return { score, label: "Fair", color: "var(--warning)", width: "66%" };
  }
  return { score, label: "Strong", color: "var(--success)", width: "100%" };
}

export const CATEGORIES = [
  "Social",
  "Email",
  "Work",
  "Development",
  "Finance",
  "Shopping",
  "Other",
];
