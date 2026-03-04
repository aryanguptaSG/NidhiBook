import crypto from 'crypto';
import argon2 from 'argon2';

let runtimeDerivedKey: Buffer | null = null;

export function getDerivedKey() {
    return runtimeDerivedKey;
}

export async function generateMasterKey(password: string): Promise<string> {
    const salt = crypto.randomBytes(16);
    const hash = await argon2.hash(password, { salt, type: argon2.argon2id });
    return hash;
}

export async function deriveKeyForSession(password: string, saltHex: string): Promise<void> {
    const salt = Buffer.from(saltHex, 'hex');
    runtimeDerivedKey = await argon2.hash(password, {
        salt,
        type: argon2.argon2id,
        raw: true,
        hashLength: 32,
    }) as unknown as Buffer; // argon2 raw returns Buffer
    console.log('[Encryption] Runtime AES-256 key secured in memory.');
}

export function lockSession() {
    if (runtimeDerivedKey) {
        crypto.randomFillSync(runtimeDerivedKey);
        runtimeDerivedKey = null;
    }
    console.log('[Encryption] Session locked, keys purged.');
}

export function initDevKey() {
    if (process.env.NODE_ENV !== 'production' && !runtimeDerivedKey) {
        runtimeDerivedKey = crypto.createHash('sha256').update('NIDHIBOOK_DEV_SUPER_SECRET_KEY!^^').digest();
        console.log('[Encryption] Dev key initialized.');
    }
}
