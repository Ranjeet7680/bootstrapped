import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/ui/Navbar";
import { Background3D } from "@/components/canvas/Background3D";
import { SettingsProvider } from "@/context/SettingsContext";
import { AuthProvider } from "@/context/AuthContext";
import { SettingsModal } from "@/components/ui/SettingsModal";
import { portfolioData } from "@/data/portfolio";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const { profile } = portfolioData;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: profile.seoTitle,
  description: profile.seoDescription,
  keywords: profile.keywords,
  authors: [{ name: profile.name }],
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: profile.seoTitle,
    description: profile.seoDescription,
    url: profile.siteUrl,
    siteName: `${profile.name} Portfolio`,
    images: [
      {
        url: "/assets/profile.jpg",
        width: 1200,
        height: 630,
        alt: profile.name,
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <SettingsProvider>
        <AuthProvider>
          <body className="antialiased font-sans bg-background text-foreground selection:bg-primary-start/30 selection:text-white transition-colors duration-300">
            <Navbar />
            <SettingsModal />
            <Background3D />
            {children}
          </body>
        </AuthProvider>
      </SettingsProvider>
    </html>
  );
}
