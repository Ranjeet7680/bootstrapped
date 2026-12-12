import type { Metadata } from "next";
import { AdminRecruitmentDashboard } from "@/components/admin/AdminRecruitmentDashboard";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Recruitment Admin Dashboard",
  robots: { index: false, follow: false },
};

export default function AdminRecruitmentPage() {
  return (
    <>
      <AdminRecruitmentDashboard />
      <Footer />
    </>
  );
}
