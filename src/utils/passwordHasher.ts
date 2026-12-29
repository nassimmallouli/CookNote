
import {
  pbkdf2,
  randomBytes,
  timingSafeEqual,
} from 'react-native-quick-crypto';

const ITERATIONS = 600_000;
const KEY_LENGTH = 64;
const DIGEST = 'sha512';
const SALT_LENGTH = 16;


function deriveKey(
  password: string,
  salt: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    pbkdf2(
      password,
      salt,
      ITERATIONS,
      KEY_LENGTH,
      DIGEST,
      (error, derivedKey) => {
        if (error) {
          reject(error);
          return;
        }

        if (!derivedKey) {
          reject(new Error('Password derivation failed.'));
          return;
        }

        resolve(derivedKey.toString('hex'));
      },
    );
  });
}


function hexToBytes(hex: string): Uint8Array {
  if (
    hex.length % 2 !== 0 ||
    !/^[0-9a-f]+$/i.test(hex)
  ) {
    throw new Error('Invalid hexadecimal value.');
  }

  const bytes = new Uint8Array(hex.length / 2);

  for (let index = 0; index < bytes.length; index += 1) {
    const offset = index * 2;
    bytes[index] = Number.parseInt(
      hex.slice(offset, offset + 2),
      16,
    );
  }

  return bytes;
}

export interface PasswordCredentials {
  passwordHash: string;
  passwordSalt: string;
}

export async function hashPassword(
  password: string,
): Promise<PasswordCredentials> {
  const passwordSalt = randomBytes(SALT_LENGTH).toString('hex');

  const passwordHash = await deriveKey(
    password,
    passwordSalt,
  );

  return {
    passwordHash,
    passwordSalt,
  };
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
  passwordSalt: string,
): Promise<boolean> {
  const candidateHash = await deriveKey(
    password,
    passwordSalt,
  );

  const expectedBytes = hexToBytes(passwordHash);
  const candidateBytes = hexToBytes(candidateHash);

  if (expectedBytes.length !== candidateBytes.length) {
    return false;
  }

  return timingSafeEqual(expectedBytes, candidateBytes);
}
