import { hash, verify } from "@node-rs/argon2";

/**
 * Argon2id with the OWASP baseline: 19 MiB memory, 2 iterations, 1 lane.
 * Hash output includes the salt, parameters and digest.
 */
// @node-rs/argon2 defaults to Argon2id.
const options = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

export function hashPassword(plain: string): Promise<string> {
  return hash(plain, options);
}

export async function verifyPassword(
  plain: string,
  stored: string,
): Promise<boolean> {
  try {
    return await verify(stored, plain, options);
  } catch {
    return false;
  }
}

/** Simple strength rule. Long passphrases pass, short strings do not. */
export function passwordProblem(password: string): string | null {
  if (password.length < 12) return "Use at least 12 characters.";
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password))
    return "Include at least one letter and one number.";
  return null;
}
