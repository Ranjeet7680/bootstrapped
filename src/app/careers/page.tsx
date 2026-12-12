import type { Metadata } from "next";
import { CareersPortalClient } from "@/components/careers/CareersPortalClient";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Careers | We Are Hiring",
  description:
    "Explore open AI, Engineering, Security, Design, and Growth roles and apply through our 10-step recruitment portal.",
};

export default function CareersPage() {
  return (
    <>
      <CareersPortalClient />
      <Footer />
    </>
  );
}
