import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';

let isFirebaseAdminInitialized = false;

function ensureAdminInitialized() {
    if (isFirebaseAdminInitialized) return;
    try {
        admin.initializeApp({
            credential: admin.credential.applicationDefault()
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

    if (process.env.NODE_ENV !== 'production' && token === 'DEV_MOCK_TOKEN') {
        (req as any).user = { uid: 'dev_user_123', email: 'dev@nidhibook.local' };
        return next();
    }

    try {
        ensureAdminInitialized();
        const decodedToken = await admin.auth().verifyIdToken(token);
        (req as any).user = decodedToken;
        next();
    } catch (error) {
        console.error('[Auth] Failed to verify token:', error);
        return res.status(403).json({ error: 'Unauthorized: invalid token' });
    }
}
