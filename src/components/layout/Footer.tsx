import Link from "next/link";
import { portfolioData } from "@/data/portfolio";

export const Footer = () => {
    const { profile, footer } = portfolioData;

    return (
        <footer className="py-10 border-t border-black/5 dark:border-white/5 bg-white/50 dark:bg-black/40 backdrop-blur-sm relative z-10">
            <div className="container max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        © {footer.copyrightYear} {profile.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{footer.tagline}</p>
                </div>

                <nav aria-label="Footer Navigation" className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <Link href="/#about" className="hover:text-primary-start transition-colors">
                        About
                    </Link>
                    <Link href="/#projects" className="hover:text-primary-start transition-colors">
                        Projects
                    </Link>
                    <Link href="/#experience" className="hover:text-primary-start transition-colors">
                        Experience
                    </Link>
                    <Link href="/#contact" className="hover:text-primary-start transition-colors">
                        Contact
                    </Link>
                    <Link href="/careers" className="hover:text-primary-start transition-colors font-semibold text-primary-start dark:text-accent">
                        Careers
                    </Link>
                    <Link href="/admin/recruitment" className="hover:text-primary-start transition-colors">
                        Recruitment Admin
                    </Link>
                    <Link href="/weather" className="hover:text-primary-start transition-colors">
                        Storm Tracker
                    </Link>
                </nav>
            </div>
        </footer>
    );
};
