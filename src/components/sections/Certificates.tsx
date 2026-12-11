"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Award, BadgeCheck, Calendar, ExternalLink, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { CertificateCategory, CertificateItem, portfolioData } from "@/data/portfolio";

export const Certificates = () => {
    const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
    const [categoryFilter, setCategoryFilter] = useState<"All" | CertificateCategory>("All");
    const [query, setQuery] = useState("");
    const [showAllDirectory, setShowAllDirectory] = useState(false);

    const { certificates, certificateCategories } = portfolioData;

    const featuredCertificates = useMemo(
        () => certificates.filter((cert) => cert.featured && cert.src),
        [certificates]
    );

    const filteredCertificates = useMemo(() => {
        const q = query.trim().toLowerCase();
        return certificates.filter((cert) => {
            const matchesCategory = categoryFilter === "All" || cert.category === categoryFilter;
            if (!matchesCategory) return false;
            if (!q) return true;
            return (
                cert.title.toLowerCase().includes(q) ||
                cert.issuer.toLowerCase().includes(q) ||
                (cert.credentialId?.toLowerCase().includes(q) ?? false)
            );
        });
    }, [certificates, categoryFilter, query]);

    const visibleDirectory = showAllDirectory ? filteredCertificates : filteredCertificates.slice(0, 6);

    useEffect(() => {
        if (!selectedCert) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setSelectedCert(null);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedCert]);

    return (
        <SectionWrapper id="certificates">
            <div className="text-center mb-12 sm:mb-16">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    {certificates.length} Verified Credentials
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    Licenses & Certifications
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
                    Industry certifications across OpenAI, Anthropic, Mercor, Google Cloud, IBM, ISRO, McKinsey.org, and national hackathons.
                </p>
            </div>

            {/* Featured Visual Certificates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
                {featuredCertificates.map((cert, index) => (
                    <motion.div
                        key={cert.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.05, duration: 0.4 }}
                    >
                        <GlassCard className="h-full flex flex-col p-5 group hover:shadow-2xl transition-all duration-300">
                            <button
                                type="button"
                                onClick={() => setSelectedCert(cert)}
                                aria-label={`Preview certificate: ${cert.title}`}
                                className="relative w-full h-44 mb-5 rounded-xl overflow-hidden bg-slate-900 border border-black/10 dark:border-white/10 cursor-pointer text-left"
                            >
                                <Image
                                    src={encodeURI(cert.src!)}
                                    alt={cert.title}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-xs">
                                    <span className="bg-white/90 dark:bg-slate-900/90 text-gray-900 dark:text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg border border-white/20">
                                        Click to Expand Preview
                                    </span>
                                </div>

                                <div className="absolute top-2.5 right-2.5 p-1.5 bg-black/60 backdrop-blur-md rounded-lg text-white">
                                    <BadgeCheck className="w-4 h-4 text-emerald-400" />
                                </div>
                            </button>

                            <div className="flex-1 flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary-start dark:text-accent bg-primary-start/10 border border-primary-start/20 px-2 py-0.5 rounded">
                                            {cert.issuer}
                                        </span>
                                        {cert.issuedDate && (
                                            <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
                                                {cert.issuedDate}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-primary-start dark:group-hover:text-accent transition-colors">
                                        {cert.title}
                                    </h3>
                                    {cert.description && (
                                        <p className="text-gray-600 dark:text-gray-300 text-xs leading-relaxed mb-4">
                                            {cert.description}
                                        </p>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-2 mt-auto">
                                    {cert.verificationUrl ? (
                                        <a
                                            href={cert.verificationUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-xs font-medium text-primary-start dark:text-accent hover:underline inline-flex items-center gap-1"
                                        >
                                            Verify <ExternalLink className="w-3 h-3" />
                                        </a>
                                    ) : (
                                        <span className="text-xs text-gray-500 font-mono">Verified</span>
                                    )}
                                    <Button3D
                                        type="button"
                                        variant="outline"
                                        className="h-8 px-3 text-xs"
                                        onClick={() => setSelectedCert(cert)}
                                    >
                                        Inspect <ExternalLink className="w-3 h-3 ml-1" />
                                    </Button3D>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                ))}
            </div>

            {/* Complete Searchable & Filterable Credentials Directory */}
            <div className="rounded-3xl border border-black/10 dark:border-white/10 bg-white/50 dark:bg-slate-900/40 backdrop-blur-xl p-5 sm:p-8">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Award className="w-5 h-5 text-primary-start" />
                            <span>All Credentials ({filteredCertificates.length})</span>
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            Browse or filter all {certificates.length} licenses & certifications synced from LinkedIn.
                        </p>
                    </div>

                    <div className="relative w-full lg:w-72">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setShowAllDirectory(true);
                            }}
                            placeholder="Search title, issuer, or ID..."
                            aria-label="Search certifications"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm bg-black/5 dark:bg-slate-950/70 border border-black/10 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-primary-start dark:focus:border-accent"
                        />
                    </div>
                </div>

                {/* Category Filters */}
                <div className="flex flex-wrap gap-2 mb-6">
                    {certificateCategories.map((cat) => {
                        const active = categoryFilter === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                    setCategoryFilter(cat);
                                    setShowAllDirectory(false);
                                }}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                                    active
                                        ? "bg-primary-start text-white shadow-sm"
                                        : "bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/10"
                                }`}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>

                {visibleDirectory.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">
                        No certifications matched “{query}”.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {visibleDirectory.map((cert) => (
                            <div
                                key={cert.id}
                                className="p-4 rounded-2xl bg-white/75 dark:bg-slate-950/60 border border-black/10 dark:border-white/10 flex flex-col justify-between gap-3 hover:border-primary-start/40 transition-colors"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary-start dark:text-accent bg-primary-start/10 px-2 py-0.5 rounded">
                                            {cert.issuer}
                                        </span>
                                        {cert.issuedDate && (
                                            <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {cert.issuedDate}
                                            </span>
                                        )}
                                    </div>
                                    <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-snug">
                                        {cert.title}
                                    </h4>
                                    {cert.credentialId && (
                                        <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400 mt-1.5 truncate" title={cert.credentialId}>
                                            ID: {cert.credentialId}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                                    <span className="text-[11px] text-gray-500 dark:text-gray-400">{cert.category}</span>
                                    <div className="flex items-center gap-2">
                                        {cert.src && (
                                            <button
                                                type="button"
                                                onClick={() => setSelectedCert(cert)}
                                                className="text-xs font-semibold text-gray-700 dark:text-gray-200 hover:text-primary-start"
                                            >
                                                Preview
                                            </button>
                                        )}
                                        {cert.verificationUrl && (
                                            <a
                                                href={cert.verificationUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs font-semibold text-primary-start dark:text-accent hover:underline inline-flex items-center gap-1"
                                            >
                                                Verify <ExternalLink className="w-3 h-3" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filteredCertificates.length > 6 && (
                    <div className="mt-6 text-center">
                        <Button3D
                            type="button"
                            variant="outline"
                            className="mx-auto text-xs px-5 py-2.5"
                            onClick={() => setShowAllDirectory((prev) => !prev)}
                        >
                            {showAllDirectory
                                ? "Show Fewer Credentials"
                                : `Show All ${filteredCertificates.length} Credentials`}
                        </Button3D>
                    </div>
                )}
            </div>

            {/* Lightbox Preview Modal */}
            <AnimatePresence>
                {selectedCert && selectedCert.src && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedCert(null)}
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedCert.title}
                        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
                    >
                        <motion.div
                            initial={{ scale: 0.94, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.94, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative max-w-3xl w-full bg-slate-900 border border-white/20 rounded-2xl p-5 sm:p-6 shadow-2xl overflow-hidden"
                        >
                            <div className="flex justify-between items-center gap-4 mb-4">
                                <div>
                                    <h3 className="text-lg sm:text-xl font-bold text-white">{selectedCert.title}</h3>
                                    <p className="text-xs text-accent font-medium">{selectedCert.issuer}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedCert(null)}
                                    aria-label="Close certificate preview"
                                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors shrink-0"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="relative w-full h-72 sm:h-96 rounded-xl overflow-hidden border border-white/10 bg-black">
                                <Image
                                    src={encodeURI(selectedCert.src)}
                                    alt={selectedCert.title}
                                    fill
                                    className="object-contain"
                                />
                            </div>

                            <div className="mt-4 flex flex-wrap gap-3 justify-between items-center">
                                {selectedCert.verificationUrl ? (
                                    <a
                                        href={selectedCert.verificationUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Button3D type="button" variant="outline" className="text-xs">
                                            Verify Credential <ExternalLink className="w-3.5 h-3.5 ml-1" />
                                        </Button3D>
                                    </a>
                                ) : (
                                    <span />
                                )}
                                <a href={encodeURI(selectedCert.src)} target="_blank" rel="noopener noreferrer">
                                    <Button3D type="button" variant="primary" className="text-xs">
                                        Open Image File <ExternalLink className="w-4 h-4 ml-1" />
                                    </Button3D>
                                </a>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </SectionWrapper>
    );
};
