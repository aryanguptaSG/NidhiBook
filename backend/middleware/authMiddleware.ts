import { Request, Response, NextFunction } from 'express';
import * as adminPkg from 'firebase-admin';
const admin = (adminPkg as any).default || adminPkg;
import { app } from 'electron';

let isFirebaseAdminInitialized = false;

function ensureAdminInitialized() {
    if (isFirebaseAdminInitialized) return;
    try {
        const credentialProvider = (admin as any).default?.credential || (admin as any).credential;
        if (!credentialProvider) {
            console.warn('[Firebase] Admin credential provider not found');
            return;
        }
        const actualAdmin = (admin as any).default || admin;
        const initFn = actualAdmin.initializeApp || admin.initializeApp;

        if (typeof initFn !== 'function') {
            throw new Error('firebase-admin initializeApp is not a function');
        }

        initFn({
            credential: credentialProvider.applicationDefault()
        });
        isFirebaseAdminInitialized = true;
    } catch (error) {
        console.warn('[Firebase] Admin init warning:', error);
    }
}

export async function authenticateToken(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: missing token' });
    }

    const token = authHeader.split(' ')[1];

    const isDev = !app?.isPackaged || process.env.NODE_ENV !== 'production';

    if (isDev && token === 'DEV_MOCK_TOKEN') {
        (req as any).user = { uid: 'dev_user_123', email: 'dev@nidhibook.local' };
        return next();
    }

    try {
        ensureAdminInitialized();
        const authProvider = (admin as any).default?.auth || (admin as any).auth;
        if (typeof authProvider === 'function') {
            const decodedToken = await authProvider().verifyIdToken(token);
            (req as any).user = decodedToken;
            return next();
        }
        throw new Error('Firebase Admin auth() is not a function');
    } catch (error: any) {
        if (isDev) {
            console.warn('[Auth] Verification failed in DEV, using fallback user:', error.message);
            (req as any).user = { uid: 'dev_user_123', email: 'dev@nidhibook.local', mock: true };
            return next();
        }
        console.error('[Auth] Failed to verify token:', error);
        return res.status(403).json({ error: 'Unauthorized: invalid token' });
    }
}
