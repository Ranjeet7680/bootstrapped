"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
    onAuthStateChanged,
    User,
    signOut as firebaseSignOut,
    signInWithPopup,
    updateProfile
} from "firebase/auth";
import { auth, db, googleProvider } from "@/lib/firebase";
import { doc, setDoc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";

export interface UserProfileData {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    bio?: string;
    phone?: string;
    role?: string;
    location?: string;
    skills?: string[];
    createdAt?: any;
    lastLogin?: any;
}

interface AuthContextType {
    user: User | null;
    userProfile: UserProfileData | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    updateUserProfile: (data: Partial<UserProfileData>) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                const userRef = doc(db, "users", currentUser.uid);
                let profile: UserProfileData = {
                    uid: currentUser.uid,
                    email: currentUser.email,
                    displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "User",
                    photoURL: currentUser.photoURL,
                    bio: "AI & Tech Enthusiast exploring next-gen platforms.",
                    role: "Developer / Member",
                    location: "India",
                    skills: ["AI/ML", "React", "Next.js", "Python"]
                };

                try {
                    const userSnap = await getDoc(userRef);

                    if (!userSnap.exists()) {
                        await setDoc(userRef, {
                            ...profile,
                            createdAt: serverTimestamp(),
                            lastLogin: serverTimestamp(),
                        });
                    } else {
                        const existingData = userSnap.data() as UserProfileData;
                        profile = { ...profile, ...existingData };
                        await setDoc(userRef, { lastLogin: serverTimestamp() }, { merge: true });
                    }
                } catch (error) {
                    console.warn("Firestore user sync warning:", error);
                }

                setUserProfile(profile);
            } else {
                setUserProfile(null);
            }

            setUser(currentUser);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
        } catch (error) {
            console.error("Error signing in with Google", error);
            throw error;
        }
    };

    const updateUserProfile = async (data: Partial<UserProfileData>) => {
        if (!user) return;
        const userRef = doc(db, "users", user.uid);

        try {
            if (data.displayName && auth.currentUser) {
                await updateProfile(auth.currentUser, { displayName: data.displayName });
            }
            await updateDoc(userRef, data as any);
            setUserProfile(prev => prev ? { ...prev, ...data } : null);
        } catch (e) {
            console.error("Failed to update user profile", e);
            throw e;
        }
    };

    const logout = async () => {
        try {
            await firebaseSignOut(auth);
            setUserProfile(null);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    return (
        <AuthContext.Provider value={{ user, userProfile, loading, signInWithGoogle, updateUserProfile, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
