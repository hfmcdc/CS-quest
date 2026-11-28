import type { Metadata } from "next";
import BiologyHome from "@/components/biology/BiologyHome";

export const metadata: Metadata = {
  title: "Biology | Quest MC",
  description: "CBSE Class XII Biology (2026–27 syllabus) revision and MCQ practice.",
};

export default function BiologyPage() {
  return <BiologyHome />;
}
