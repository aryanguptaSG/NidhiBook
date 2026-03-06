import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    businessData: any | null;
    isBlocked: boolean;
    login: (email: string, pass: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Adding specific mock logic since firebase APIs in dev may fail without credentials.
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [businessData, setBusinessData] = useState<any>(null);
    const [isBlocked, setIsBlocked] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In strict development without real keys, auto-login for testing purposes
        if (import.meta.env.VITE_FIREBASE_API_KEY?.includes("MOCK_KEY")) {
            setUser({
                uid: 'mock-user',
                email: 'dev@nidhibook.local',
                getIdToken: async () => 'DEV_MOCK_TOKEN'
            } as any);
            setBusinessData({
                businessName: "Acme Corp Dev",
                subscriptionStatus: "active",
                expiryDate: "2030-12-31T23:59:59Z",
                registeredIp: 'mock-ip'
            });
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (u) => {
            setUser(u);
            if (u) {
                try {
                    const docRef = doc(db, 'businesses', u.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setBusinessData(data);

                        // Device Locking Check (IP Based)
                        try {
                            const ipRes = await fetch('https://api64.ipify.org?format=json');
                            const ipData = await ipRes.json();
                            const currentIp = ipData.ip;

                            if (data.registeredIp && data.registeredIp !== 'unknown' && data.registeredIp !== currentIp) {
                                console.error("Device IP Mismatch! Registered:", data.registeredIp, "Current:", currentIp);
                                setIsBlocked(true);
                            }
                        } catch (ipErr) {
                            console.warn("Failed to verify IP, assuming safe for now.", ipErr);
                        }
                    } else {
                        console.warn("No business subscription mapping found for user:", u.uid);
                    }
                } catch (e) {
                    console.error("Failed to load business metadata:", e);
                }
            } else {
                setBusinessData(null);
                setIsBlocked(false);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const login = async (email: string, pass: string) => {
        if (import.meta.env.VITE_FIREBASE_API_KEY?.includes("MOCK_KEY")) {
            setUser({
                uid: 'mock-user',
                email,
                getIdToken: async () => 'DEV_MOCK_TOKEN'
            } as any);
            setBusinessData({ subscriptionStatus: "active" });
            return;
        }
        await signInWithEmailAndPassword(auth, email, pass);
    };

    const logout = async () => {
        if (import.meta.env.VITE_FIREBASE_API_KEY?.includes("MOCK_KEY")) {
            setUser(null);
            return;
        }
        await signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, businessData, isBlocked, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
