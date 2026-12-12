import type { Metadata } from "next";
import { CareersJobsClient } from "@/components/careers/CareersJobsClient";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Open Jobs | Careers",
  description:
    "Browse open engineering, AI, security, design, and product roles and view full job requirements.",
};

export default function CareersJobsPage() {
  return (
    <>
      <CareersJobsClient />
      <Footer />
    </>
  );
}
