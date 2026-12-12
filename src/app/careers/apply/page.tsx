import type { Metadata } from "next";
import { CareersApplyClient } from "@/components/careers/CareersApplyClient";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Apply | Careers",
  description:
    "Complete the 10-step candidate application with save-and-resume support and instant tracking ID.",
};

export default function CareersApplyPage() {
  return (
    <>
      <CareersApplyClient />
      <Footer />
    </>
  );
}
