import type { Metadata } from "next";
import FormulaSheet from "@/components/physics/FormulaSheet";

export const metadata: Metadata = {
  title: "Formula sheet | Physics | Quest MC",
  description: "Class XII Physics formula sheet, one page per chapter, for quick revision.",
};

export default function FormulasPage() {
  return <FormulaSheet />;
}
