"use client";

import { motion } from "framer-motion";
import { Check, Codepen, Copy, Facebook, Github, Instagram, Linkedin, Mail, MapPin, Phone, Send, Trophy, Twitter } from "lucide-react";
import React, { useState } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { portfolioData, SocialLinkItem } from "@/data/portfolio";

const socialMeta: Record<SocialLinkItem["id"], { icon: typeof Github; color: string }> = {
    github: { icon: Github, color: "hover:bg-slate-800 hover:text-white" },
    linkedin: { icon: Linkedin, color: "hover:bg-blue-600 hover:text-white" },
    unstop: { icon: Trophy, color: "hover:bg-amber-600 hover:text-white" },
    twitter: { icon: Twitter, color: "hover:bg-sky-500 hover:text-white" },
    instagram: { icon: Instagram, color: "hover:bg-pink-600 hover:text-white" },
    facebook: { icon: Facebook, color: "hover:bg-blue-700 hover:text-white" },
    codepen: { icon: Codepen, color: "hover:bg-slate-700 hover:text-white" },
};

export const Contact = () => {
    const [formState, setFormState] = useState({ name: "", email: "", message: "" });
    const [status, setStatus] = useState<"idle" | "sending" | "success" | "mailto">("idle");
    const [copied, setCopied] = useState<string | null>(null);

    const { profile, contact, socials } = portfolioData;

    const handleCopy = (text: string, type: string) => {
        navigator.clipboard?.writeText(text);
        setCopied(type);
        setTimeout(() => setCopied(null), 2000);
    };

    const buildMailtoUrl = () => {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${formState.name || "Visitor"}`);
        const body = encodeURIComponent(
            `Name: ${formState.name}\nEmail: ${formState.email}\n\n${formState.message}`
        );
        return `mailto:${profile.email}?subject=${subject}&body=${body}`;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("sending");

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formState),
            });

            if (response.ok) {
                setStatus("success");
                setFormState({ name: "", email: "", message: "" });
                setTimeout(() => setStatus("idle"), 4000);
                return;
            }
        } catch {
            // Static deployments (like Ola.cv / static export) don't run Next.js API routes;
            // fall back cleanly to the visitor's email client.
        }

        window.location.href = buildMailtoUrl();
        setStatus("mailto");
        setTimeout(() => setStatus("idle"), 4000);
    };

    return (
        <SectionWrapper id="contact">
            <div className="text-center mb-12 sm:mb-16">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    Get In Touch
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    {contact.heading}
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-xl mx-auto text-sm sm:text-base">
                    {contact.subtitle}
                </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                <div className="lg:col-span-5 space-y-5">
                    <GlassCard className="p-5 group hover:border-primary-start/50 transition-all duration-300">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-4 min-w-0">
                                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl shrink-0">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Direct Email</p>
                                    <a
                                        href={`mailto:${profile.email}`}
                                        className="text-sm font-bold text-gray-900 dark:text-white hover:text-primary-start transition-colors break-all"
                                    >
                                        {profile.email}
                                    </a>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleCopy(profile.email, "email")}
                                className="p-2 text-gray-400 hover:text-primary-start rounded-lg transition-colors shrink-0"
                                aria-label="Copy Email"
                                title="Copy Email"
                            >
                                {copied === "email" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-5 group hover:border-primary-start/50 transition-all duration-300">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl shrink-0">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Phone & WhatsApp</p>
                                    <a
                                        href={profile.phoneHref}
                                        className="text-sm font-bold text-gray-900 dark:text-white hover:text-primary-start transition-colors"
                                    >
                                        {profile.phone}
                                    </a>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => handleCopy(profile.phone, "phone")}
                                className="p-2 text-gray-400 hover:text-primary-start rounded-lg transition-colors shrink-0"
                                aria-label="Copy Phone Number"
                                title="Copy Phone Number"
                            >
                                {copied === "phone" ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-5 group">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl shrink-0">
                                <MapPin className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Location</p>
                                <p className="text-sm font-bold text-gray-900 dark:text-white">
                                    {profile.locationFull}
                                </p>
                            </div>
                        </div>
                    </GlassCard>

                    <GlassCard className="p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">
                            Social Media & Developer Profiles
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {socials.map((social) => {
                                const meta = socialMeta[social.id];
                                return (
                                    <SocialLink
                                        key={social.id}
                                        href={social.href}
                                        icon={meta.icon}
                                        label={social.label}
                                        color={meta.color}
                                    />
                                );
                            })}
                        </div>
                    </GlassCard>
                </div>

                <div className="lg:col-span-7">
                    <GlassCard className="p-6 sm:p-8">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                            {contact.formTitle}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-6">
                            {contact.formSubtitle}
                        </p>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="contact-name"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2"
                                >
                                    Your Name
                                </label>
                                <input
                                    id="contact-name"
                                    type="text"
                                    required
                                    className="w-full bg-black/5 dark:bg-slate-900/60 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary-start dark:focus:border-accent transition-colors placeholder:text-gray-400"
                                    placeholder="e.g. Alex Smith"
                                    value={formState.name}
                                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="contact-email"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2"
                                >
                                    Your Email
                                </label>
                                <input
                                    id="contact-email"
                                    type="email"
                                    required
                                    className="w-full bg-black/5 dark:bg-slate-900/60 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary-start dark:focus:border-accent transition-colors placeholder:text-gray-400"
                                    placeholder="alex@example.com"
                                    value={formState.email}
                                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="contact-message"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2"
                                >
                                    Message
                                </label>
                                <textarea
                                    id="contact-message"
                                    required
                                    rows={5}
                                    className="w-full bg-black/5 dark:bg-slate-900/60 border border-black/10 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-primary-start dark:focus:border-accent transition-colors placeholder:text-gray-400 resize-none"
                                    placeholder={`Hello ${profile.name.split(" ")[0]}, I'd like to discuss a project...`}
                                    value={formState.message}
                                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                                />
                            </div>

                            <Button3D type="submit" variant="primary" className="w-full py-3.5 text-base" disabled={status === "sending"}>
                                {status === "sending" ? (
                                    <span>Sending Message...</span>
                                ) : status === "success" ? (
                                    <span className="flex items-center gap-2 text-emerald-200">
                                        <Check className="w-5 h-5" /> Message Sent Successfully!
                                    </span>
                                ) : status === "mailto" ? (
                                    <span className="flex items-center gap-2 text-emerald-200">
                                        <Check className="w-5 h-5" /> Opening your email client...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-2">
                                        Send Message <Send className="w-4 h-4" />
                                    </span>
                                )}
                            </Button3D>
                        </form>
                    </GlassCard>
                </div>
            </div>
        </SectionWrapper>
    );
};

const SocialLink = ({
    href,
    icon: Icon,
    label,
    color,
}: {
    href: string;
    icon: typeof Github;
    label: string;
    color: string;
}) => (
    <motion.a
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.95 }}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        className={`p-3 bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-xl text-gray-700 dark:text-gray-300 transition-all duration-300 ${color}`}
    >
        <Icon className="w-5 h-5" />
    </motion.a>
);
