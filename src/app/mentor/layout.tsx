import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentor Weekly Report",
  description: "Submit your weekly mentorship session feedback to Shamzbridge Consult.",
};

export default function MentorLayout({ children }: LayoutProps<"/mentor">) {
  return children;
}
