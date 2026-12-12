import type { Metadata } from "next";
import { CareersTrackClient } from "@/components/careers/CareersTrackClient";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Track Application | Careers",
  description:
    "Check the real-time status and interview schedule for your submitted job application.",
};

export default function CareersTrackPage() {
  return (
    <>
      <CareersTrackClient />
      <Footer />
    </>
  );
}
