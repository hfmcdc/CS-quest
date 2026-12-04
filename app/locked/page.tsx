import LockedPreview from "@/components/LockedPreview";

export const metadata = { title: "Sign in to unlock | Quest MC" };

/** Guests are sent here (by middleware.ts, the address bar keeps the original link) for any screen that holds learning content or a test. */
export default function Page() { return <LockedPreview />; }
