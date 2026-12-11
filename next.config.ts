import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable static export if you use API routes or NextAuth, which Vercel supports natively
  // output: 'export', 
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
