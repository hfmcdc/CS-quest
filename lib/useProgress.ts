"use client";

import { useEffect } from "react";
import type { StudySubject } from "@/lib/access";
import { markDone } from "@/lib/progressClient";

/** A flashcard counts as completed the first time it is flipped to its answer. */
export function useCardProgress(subject: StudySubject, cardId: string | undefined, flipped: boolean) {
  useEffect(() => { if (flipped) markDone(subject, "c", cardId); }, [subject, cardId, flipped]);
}
