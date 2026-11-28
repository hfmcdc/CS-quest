import type { Metadata } from "next";
import BiologyLaunch from "@/components/biology/BiologyLaunch";

export const metadata: Metadata = {
  title: "Biology Quest launches soon | Quest MC",
  description: "Biology joins Quest MC on 29 November 2026 at 5:00 PM IST: all 13 CBSE Class XII chapters.",
};

export default function BiologySoonPage() {
  return <BiologyLaunch />;
}
