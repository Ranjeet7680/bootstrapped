"use client";

import { useState, useEffect } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { User, Mail, Shield, MapPin, Phone, Edit2, Save, LogOut, CheckCircle2, Sparkles, Key } from "lucide-react";
import Image from "next/image";

export default function ProfilePage() {
    const { user, userProfile, updateUserProfile, logout, loading } = useAuth();
    const router = useRouter();

    const [isEditing, setIsEditing] = useState(false);
    const [displayName, setDisplayName] = useState("");
    const [bio, setBio] = useState("");
    const [phone, setPhone] = useState("");
    const [location, setLocation] = useState("");
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (userProfile) {
            setDisplayName(userProfile.displayName || "");
            setBio(userProfile.bio || "");
            setPhone(userProfile.phone || "+91 ");
            setLocation(userProfile.location || "India");
        }
    }, [userProfile]);

    if (loading) {
        return (
            <main className="min-h-screen pt-24 pb-12 flex items-center justify-center">
                <div className="flex items-center gap-3 text-primary-start">
                    <span className="w-4 h-4 rounded-full border-2 border-primary-start border-t-transparent animate-spin" />
                    <span className="text-sm font-semibold">Loading Profile...</span>
                </div>
            </main>
        );
    }

    if (!user) {
        return (
            <main className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center px-4 text-center">
                <GlassCard className="max-w-md w-full p-8 text-center">
                    <User className="w-12 h-12 mx-auto mb-4 text-primary-start animate-bounce" />
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Account Required</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                        Please sign in to access your profile dashboard and account settings.
                    </p>
                    <Button3D variant="primary" className="w-full" onClick={() => router.push("/login")}>
                        Go to Login Page
                    </Button3D>
                </GlassCard>
            </main>
        );
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateUserProfile({
                displayName,
                bio,
                phone,
                location
            });
            setSaveSuccess(true);
            setIsEditing(false);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (e) {
            console.error("Save error", e);
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="min-h-screen pt-24 pb-16 px-4 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20 inline-flex items-center gap-1.5 mb-2">
                        <Sparkles className="w-3.5 h-3.5" /> Firebase Account System
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">User Profile</h1>
                </div>

                <Button3D 
                    variant="outline" 
                    className="text-xs text-red-500 border-red-500/30 hover:bg-red-500/10"
                    onClick={async () => {
                        await logout();
                        router.push("/");
                    }}
                >
                    <LogOut className="w-3.5 h-3.5 mr-1" /> Sign Out
                </Button3D>
            </div>

            {saveSuccess && (
                <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    Profile updated successfully in Firebase Firestore!
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Card: Avatar & Summary */}
                <GlassCard className="p-6 text-center flex flex-col items-center justify-between">
                    <div className="flex flex-col items-center">
                        <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-primary-start shadow-xl mb-4 bg-slate-900 flex items-center justify-center">
                            {user.photoURL ? (
                                <Image src={user.photoURL} alt={user.displayName || "User"} fill className="object-cover" />
                            ) : (
                                <User className="w-12 h-12 text-primary-start" />
                            )}
                        </div>

                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{userProfile?.displayName}</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{user.email}</p>
                        
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                            <Shield className="w-3 h-3" /> Verified Account
                        </span>
                    </div>

                    <div className="w-full pt-6 mt-6 border-t border-black/10 dark:border-white/10 text-left text-xs space-y-2">
                        <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                            <span>Project:</span>
                            <span className="font-semibold text-gray-800 dark:text-gray-200">true-carrer-ai</span>
                        </div>
                        <div className="flex items-center justify-between text-gray-500 dark:text-gray-400">
                            <span>UID:</span>
                            <span className="font-mono text-[10px] text-gray-400 truncate max-w-[120px]">{user.uid}</span>
                        </div>
                    </div>
                </GlassCard>

                {/* Right Card: Editable Profile Details */}
                <GlassCard className="md:col-span-2 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Account Details</h3>
                        {!isEditing ? (
                            <Button3D variant="outline" className="text-xs px-3 py-1.5" onClick={() => setIsEditing(true)}>
                                <Edit2 className="w-3.5 h-3.5 mr-1" /> Edit Profile
                            </Button3D>
                        ) : (
                            <button onClick={() => setIsEditing(false)} className="text-xs text-gray-400 hover:underline">
                                Cancel
                            </button>
                        )}
                    </div>

                    {!isEditing ? (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Full Name</label>
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">{userProfile?.displayName || "Not set"}</p>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Bio</label>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{userProfile?.bio || "No bio added."}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Phone Number</label>
                                    <p className="text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                                        <Phone className="w-3.5 h-3.5 text-primary-start" /> {userProfile?.phone || "Not set"}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Location</label>
                                    <p className="text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5 text-primary-start" /> {userProfile?.location || "India"}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2">Skills & Interests</label>
                                <div className="flex flex-wrap gap-2">
                                    {(userProfile?.skills || ["AI/ML", "React", "Next.js"]).map((skill, idx) => (
                                        <span key={idx} className="text-xs bg-primary-start/10 text-primary-start dark:text-accent border border-primary-start/20 px-2.5 py-1 rounded-full font-medium">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">Display Name</label>
                                <input
                                    type="text"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                    className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-primary-start"
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">Bio Summary</label>
                                <textarea
                                    rows={3}
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-primary-start resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">Phone</label>
                                    <input
                                        type="text"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-primary-start"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">Location</label>
                                    <input
                                        type="text"
                                        value={location}
                                        onChange={(e) => setLocation(e.target.value)}
                                        className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl px-4 py-2 text-sm text-gray-900 dark:text-white outline-none focus:border-primary-start"
                                    />
                                </div>
                            </div>

                            <div className="pt-2">
                                <Button3D variant="primary" type="submit" className="w-full text-xs" disabled={saving}>
                                    <Save className="w-3.5 h-3.5 mr-1" /> {saving ? "Saving Changes..." : "Save Profile Details"}
                                </Button3D>
                            </div>
                        </form>
                    )}
                </GlassCard>
            </div>
        </main>
    );
}
