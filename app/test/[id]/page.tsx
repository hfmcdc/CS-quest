import TestRunner from "@/components/test/TestRunner";

export const metadata = { title: "Test | Quest MC" };

export default function Page({ params }: { params: { id: string } }) { return <TestRunner id={params.id} />; }
