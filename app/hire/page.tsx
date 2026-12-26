import type { Metadata } from "next";
import { SolutionIndex } from "@/components/SolutionIndex";
import { rolePages } from "@/lib/roles";
export const metadata: Metadata = {
  title: "Hire Sandipan Das — Full-Stack, MERN, React Native & SAP Developer",
  description:
    "Open to work. Hire Sandipan Das for full-time roles, contracts or freelance projects as a full-stack, MERN, React Native or SAP ABAP developer.",
  alternates: { canonical: "/hire" },
};
export default function HirePage() {
  return <SolutionIndex type="hire" items={rolePages} />;
}
