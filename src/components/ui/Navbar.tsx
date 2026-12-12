"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    BookOpen,
    Briefcase,
    ChevronDown,
    CloudLightning,
    Heart,
    Home,
    Lock,
    LogOut,
    Menu,
    MessageSquare,
    Moon,
    Settings,
    Sparkles,
    Sun,
    User as UserIcon,
    Video,
    X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { portfolioData } from "@/data/portfolio";

const sectionLinks = [
    { id: "about", name: "About", href: "/#about" },
    { id: "skills", name: "Skills", href: "/#skills" },
    { id: "projects", name: "Projects", href: "/#projects" },
    { id: "experience", name: "Experience", href: "/#experience" },
    { id: "certificates", name: "Credentials", href: "/#certificates" },
    { id: "contact", name: "Contact", href: "/#contact" },
];

const extraPages = [
    { name: "Home", path: "/", icon: Home },
    { name: "Careers", path: "/careers", icon: Briefcase },
    { name: "AI Assistant", path: "/ai", icon: Sparkles },
    { name: "Storm Tracker", path: "/weather", icon: CloudLightning },
    { name: "Blog", path: "/blog", icon: BookOpen },
    { name: "Videos", path: "/video", icon: Video },
    { name: "Forum", path: "/forum", icon: MessageSquare },
    { name: "Support", path: "/donate", icon: Heart },
];

export const Navbar = () => {
    const pathname = usePathname();
    const { theme, setTheme, toggleSettings } = useSettings();
    const { user, logout } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const [activeSection, setActiveSection] = useState<string>("");
    const moreRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

    const isDark = theme === "dark";

    const toggleQuickTheme = () => {
        setTheme(isDark ? "light" : "dark");
    };

    useEffect(() => {
        if (pathname !== "/") return;

        const elements = sectionLinks
            .map((s) => document.getElementById(s.id))
            .filter((el): el is HTMLElement => Boolean(el));

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
                if (visible[0]?.target.id) {
                    setActiveSection(visible[0].target.id);
                }
            },
            { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.3, 0.6] }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, [pathname]);

    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isMobileMenuOpen]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsMobileMenuOpen(false);
                setIsMoreOpen(false);
            }
        };
        const handleClickOutside = (event: MouseEvent) => {
            if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
                setIsMoreOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleMobileSectionClick = (id: string) => {
        setIsMobileMenuOpen(false);
        if (pathname === "/") {
            requestAnimationFrame(() => {
                document.body.style.overflow = "";
                document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
            });
        }
    };

    return (
        <>
            {/* Top Scroll Progress Bar */}
            <motion.div
                style={{ scaleX }}
                className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-400 origin-left z-[70] pointer-events-none"
            />

            {/* Desktop Floating Navigation */}
            <header className="hidden md:flex fixed top-0 left-0 right-0 z-50 justify-center pt-4 px-4 pointer-events-none">
                <motion.nav
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    aria-label="Primary Navigation"
                    className="pointer-events-auto flex items-center justify-between gap-4 w-full max-w-5xl px-4 lg:px-5 py-2.5 rounded-full bg-white/88 dark:bg-slate-950/82 backdrop-blur-xl border border-indigo-500/15 dark:border-white/15 shadow-xl shadow-indigo-500/10 dark:shadow-black/50"
                >
                    <Link
                        href="/"
                        className="flex items-center gap-2.5 shrink-0 group"
                    >
                        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white text-xs font-extrabold flex items-center justify-center shadow-md shadow-indigo-500/30 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                            RK
                        </span>
                        <span className="text-sm lg:text-base font-bold tracking-tight text-gradient whitespace-nowrap">
                            {portfolioData.profile.brandName}
                        </span>
                    </Link>

                    <ul className="flex items-center gap-0.5 lg:gap-1">
                        {sectionLinks.map((item) => {
                            const isActive = pathname === "/" && activeSection === item.id;
                            return (
                                <li key={item.href} className="relative">
                                    <Link
                                        href={item.href}
                                        className={`relative z-10 block px-3 py-1.5 rounded-full text-xs lg:text-sm font-medium transition-colors ${
                                            isActive
                                                ? "text-white"
                                                : "text-gray-700 dark:text-gray-300 hover:text-primary-start dark:hover:text-white"
                                        }`}
                                    >
                                        {item.name}
                                    </Link>
                                    {isActive && (
                                        <motion.span
                                            layoutId="activeNavSection"
                                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                            className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-md shadow-indigo-500/30 -z-0"
                                        />
                                    )}
                                </li>
                            );
                        })}
                    </ul>

                    <div className="flex items-center gap-1 shrink-0">
                        <div className="relative" ref={moreRef}>
                            <button
                                type="button"
                                onClick={() => setIsMoreOpen((prev) => !prev)}
                                aria-expanded={isMoreOpen}
                                aria-haspopup="menu"
                                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                            >
                                <span>More</span>
                                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMoreOpen ? "rotate-180" : ""}`} />
                            </button>

                            <AnimatePresence>
                                {isMoreOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                                        transition={{ duration: 0.16, ease: "easeOut" }}
                                        role="menu"
                                        className="absolute right-0 mt-2 w-48 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-black/10 dark:border-white/10 shadow-xl p-1.5 z-50"
                                    >
                                        {extraPages.map((page) => {
                                            const Icon = page.icon;
                                            const active = pathname === page.path;
                                            return (
                                                <Link
                                                    key={page.path}
                                                    href={page.path}
                                                    onClick={() => setIsMoreOpen(false)}
                                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                                                        active
                                                            ? "bg-primary-start text-white"
                                                            : "text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
                                                    }`}
                                                >
                                                    <Icon className="w-4 h-4" />
                                                    <span>{page.name}</span>
                                                </Link>
                                            );
                                        })}
                                        <div className="my-1 border-t border-black/5 dark:border-white/10" />
                                        {user ? (
                                            <>
                                                <Link
                                                    href="/profile"
                                                    onClick={() => setIsMoreOpen(false)}
                                                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
                                                >
                                                    <UserIcon className="w-4 h-4" />
                                                    <span>Profile</span>
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsMoreOpen(false);
                                                        logout();
                                                    }}
                                                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
                                                >
                                                    <LogOut className="w-4 h-4" />
                                                    <span>Sign Out</span>
                                                </button>
                                            </>
                                        ) : (
                                            <Link
                                                href="/login"
                                                onClick={() => setIsMoreOpen(false)}
                                                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10"
                                            >
                                                <Lock className="w-4 h-4" />
                                                <span>Member Login</span>
                                            </Link>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <button
                            type="button"
                            onClick={toggleQuickTheme}
                            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                            title={isDark ? "Light mode" : "Dark mode"}
                            className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>

                        <button
                            type="button"
                            onClick={toggleSettings}
                            aria-label="Open appearance and language settings"
                            title="Settings"
                            className="p-2 rounded-full text-gray-700 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                        >
                            <Settings className="w-4 h-4" />
                        </button>
                    </div>
                </motion.nav>
            </header>

            {/* Mobile Top Header & Slide-Over Drawer */}
            <div className="md:hidden">
                <header className="fixed top-0 left-0 right-0 z-50 px-3.5 py-2.5 flex justify-between items-center bg-white/90 dark:bg-slate-950/90 backdrop-blur-lg border-b border-black/10 dark:border-white/10">
                    <Link href="/" className="flex items-center gap-2 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                            RK
                        </span>
                        <span className="text-base font-bold text-gradient truncate">
                            {portfolioData.profile.brandName}
                        </span>
                    </Link>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={toggleQuickTheme}
                            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200 active:scale-95 transition-transform"
                        >
                            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>

                        <button
                            type="button"
                            onClick={toggleSettings}
                            aria-label="Open settings"
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200 active:scale-95 transition-transform"
                        >
                            <Settings className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen(true)}
                            aria-label="Open navigation menu"
                            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-primary-start/15 text-primary-start dark:text-accent border border-primary-start/25 active:scale-95 transition-transform"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                    </div>
                </header>

                <AnimatePresence>
                    {isMobileMenuOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-xs"
                            />
                            <motion.div
                                initial={{ opacity: 0, x: "100%" }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: "100%" }}
                                transition={{ type: "spring", damping: 30, stiffness: 280 }}
                                className="fixed top-0 right-0 bottom-0 w-full max-w-sm z-[60] bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-l border-black/10 dark:border-white/10 flex flex-col p-5 overflow-y-auto shadow-2xl"
                            >
                                <div className="flex justify-between items-center mb-6 pb-4 border-b border-black/10 dark:border-white/10">
                                    <div className="flex items-center gap-2.5">
                                        <span className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-white text-xs font-extrabold flex items-center justify-center">
                                            RK
                                        </span>
                                        <span className="text-lg font-bold text-gradient">
                                            {portfolioData.profile.name}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        aria-label="Close navigation menu"
                                        className="min-w-[40px] min-h-[40px] flex items-center justify-center bg-black/5 dark:bg-white/10 rounded-full text-gray-900 dark:text-white active:scale-95 transition-transform"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                                            Jump to Section
                                        </p>
                                        <div className="grid grid-cols-2 gap-2.5">
                                            {sectionLinks.map((item) => {
                                                const active = pathname === "/" && activeSection === item.id;
                                                return (
                                                    <Link
                                                        key={item.href}
                                                        href={item.href}
                                                        onClick={() => handleMobileSectionClick(item.id)}
                                                        className={`px-4 py-3 rounded-xl border text-sm font-semibold transition-colors ${
                                                            active
                                                                ? "bg-primary-start text-white border-primary-start"
                                                                : "bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10 text-gray-800 dark:text-gray-100"
                                                        }`}
                                                    >
                                                        {item.name}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
                                            Explore Pages
                                        </p>
                                        <div className="grid grid-cols-2 gap-2.5">
                                            {extraPages.map((page) => {
                                                const Icon = page.icon;
                                                const active = pathname === page.path;
                                                return (
                                                    <Link
                                                        key={page.path}
                                                        href={page.path}
                                                        onClick={() => setIsMobileMenuOpen(false)}
                                                        className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                                                            active
                                                                ? "bg-primary-start text-white border-primary-start"
                                                                : "bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10 text-gray-800 dark:text-gray-200"
                                                        }`}
                                                    >
                                                        <Icon className="w-4 h-4 shrink-0" />
                                                        <span>{page.name}</span>
                                                    </Link>
                                                );
                                            })}
                                            <Link
                                                href={user ? "/profile" : "/login"}
                                                onClick={() => setIsMobileMenuOpen(false)}
                                                className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 text-sm font-medium text-gray-800 dark:text-gray-200"
                                            >
                                                {user ? <UserIcon className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                                                <span>{user ? "Profile" : "Login"}</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto pt-8 text-center text-xs text-gray-500 dark:text-gray-400">
                                    © {portfolioData.footer.copyrightYear} {portfolioData.profile.name}
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>
            </div>
        </>
    );
};
