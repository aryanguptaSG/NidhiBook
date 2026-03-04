import crypto from 'crypto';
import { getDerivedKey } from './keyManager';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits is standard for GCM
const AUTH_TAG_LENGTH = 16; // 128 bits

/**
 * Encrypts plaintext to a BLOB buffer containing: [IV][AuthTag][Ciphertext]
 */
export function encryptField(plainText: string | null | undefined): Buffer | null {
    if (!plainText) return null;

    const key = getDerivedKey();
    if (!key) throw new Error('Encryption key not initialized');

    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, iv, key);

    const encrypted = Buffer.concat([
        cipher.update(plainText, 'utf8'),
        cipher.final()
    ]);

    const authTag = cipher.getAuthTag();

    return Buffer.concat([iv, authTag, encrypted]);
}

/**
 * Decrypts a BLOB buffer formatted as: [IV][AuthTag][Ciphertext] back to plaintext
 */
export function decryptField(encryptedBuffer: Buffer | null): string | null {
    if (!encryptedBuffer || encryptedBuffer.length === 0) return null;

    const key = getDerivedKey();
    if (!key) throw new Error('Encryption key not initialized');

    if (encryptedBuffer.length <= IV_LENGTH + AUTH_TAG_LENGTH) {
        throw new Error('Invalid encrypted buffer format');
    }

    const iv = encryptedBuffer.subarray(0, IV_LENGTH);
    const authTag = encryptedBuffer.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
    const textBuffer = encryptedBuffer.subarray(IV_LENGTH + AUTH_TAG_LENGTH);

    const decipher = crypto.createDecipheriv(ALGORITHM, iv, key);
    decipher.setAuthTag(authTag);

    try {
        const decrypted = Buffer.concat([
            decipher.update(textBuffer),
            decipher.final()
        ]);
        return decrypted.toString('utf8');
    } catch (err) {
        console.error('[Cipher] Decryption failed (bad key or tag)', err);
        return null;
    }
}
