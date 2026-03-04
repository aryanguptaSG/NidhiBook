import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    businessData: any | null;
    login: (email: string, pass: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Adding specific mock logic since firebase APIs in dev may fail without credentials.
export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [businessData, setBusinessData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In strict development without real keys, auto-login for testing purposes
        if (import.meta.env.VITE_FIREBASE_API_KEY?.includes("MOCK_KEY")) {
            setUser({ uid: 'mock-user', email: 'dev@nidhibook.local' } as User);
            setBusinessData({
                businessName: "Acme Corp Dev",
                subscriptionStatus: "active",
                expiryDate: "2030-12-31T23:59:59Z",
            });
            setLoading(false);
            return;
        }

        const unsubscribe = onAuthStateChanged(auth, async (u) => {
            setUser(u);
            if (u) {
                try {
                    console.log("Attempting to fetch business data for UID:", u.uid);
                    const docRef = doc(db, 'businesses', u.uid);
                    const docSnap = await getDoc(docRef);
                    if (docSnap.exists()) {
                        console.log("Business data found:", docSnap.data());
                        setBusinessData(docSnap.data());
                    } else {
                        console.warn("No business subscription mapping found for user:", u.uid);
                    }
                } catch (e) {
                    console.error("Failed to load business metadata:", e);
                }
            } else {
                setBusinessData(null);
            }
            setLoading(false);
        });
        return unsubscribe;
    }, []);

    const login = async (email: string, pass: string) => {
        console.log("Firebase API Key (masked):", import.meta.env.VITE_FIREBASE_API_KEY?.substring(0, 8) + "...");
        if (import.meta.env.VITE_FIREBASE_API_KEY?.includes("MOCK_KEY")) {
            console.log("Logging in with MOCK keys...");
            setUser({ uid: 'mock-user', email } as User);
            setBusinessData({ subscriptionStatus: "active" });
            return;
        }
        console.log("Attempting Firebase login for:", email);
        await signInWithEmailAndPassword(auth, email, pass);
        console.log("Firebase login successful!");
    };

    const logout = async () => {
        if (import.meta.env.VITE_FIREBASE_API_KEY?.includes("MOCK_KEY")) {
            setUser(null);
            return;
        }
        await signOut(auth);
    };

    return (
        <AuthContext.Provider value={{ user, businessData, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
