import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

/**
 * Password hashing helpers.
 *
 * Passwords are hashed with scrypt (Node's built-in `crypto` module), so the
 * project needs no extra dependency such as bcrypt. The stored format is:
 *
 *   scrypt$<salt-hex>$<derived-key-hex>
 *
 * This module deliberately has no Next.js imports so it can also be used from
 * plain Node scripts (e.g. `scripts/create-admin.mjs`).
 */

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password.normalize("NFKC"), salt, KEY_LENGTH);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  if (typeof stored !== "string") return false;
  const [scheme, salt, key] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !key) return false;

  let derived: Buffer;
  let expected: Buffer;
  try {
    derived = scryptSync(password.normalize("NFKC"), salt, KEY_LENGTH);
    expected = Buffer.from(key, "hex");
  } catch {
    return false;
  }
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export const MIN_PASSWORD_LENGTH = 8;

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }
  return null;
}
