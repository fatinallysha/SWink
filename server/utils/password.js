import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

// Passwords are never stored as typed, only as salted scrypt hashes.
const scryptAsync = promisify(scrypt);
const options = { N: 16384, r: 8, p: 5 };

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64, options);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

// Used when the email is unknown, so both cases take about the same time.
const dummyHash = hashPassword(randomBytes(32).toString("hex"));

export async function verifyPassword(password, storedHash) {
  const [salt, key] = (storedHash || (await dummyHash)).split(":");
  const expected = Buffer.from(key, "hex");
  const actual = await scryptAsync(password, Buffer.from(salt, "hex"), expected.length, options);
  return timingSafeEqual(actual, expected) && Boolean(storedHash);
}
