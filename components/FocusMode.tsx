"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";

/** A chapter screen is /physics/<chapter>..., /chemistry/<chapter> or /biology/<chapter>. Picking a chapter starts Focus mode on its own. */
export const isChapterRoute = (path: string) => /^\/(physics|chemistry|biology)\/[^/]+/.test(path);

/** A running test is /test/<id>. The test screen owns its own full-height layout and hides the menus itself (TestRunner), so Focus mode stays out of its way. */
export const isTestRunRoute = (path: string) => /^\/test\/[^/]+/.test(path);

/** Event the navigation fires so a student on Computer or Maths (no chapter screens) can start Focus mode by hand. */
export const FOCUS_TOGGLE_EVENT = "qmc-focus-toggle";

/**
 * Distraction-free mode: while on, every menu is hidden (CSS keys off html[data-focus="on"]) and only the study screen is left.
 * It turns on by itself when a chapter is opened, turns off when the student leaves that chapter, and a floating button brings the menus back.
 */
export default function FocusMode() {
  const path = usePathname() || "/";
  const [on, setOn] = useState(() => isChapterRoute(path));

  useEffect(() => { setOn(isChapterRoute(path)); }, [path]);
  useEffect(() => { if (!isTestRunRoute(path)) document.documentElement.setAttribute("data-focus", on ? "on" : "off"); }, [on, path]);
  useEffect(() => {
    const toggle = () => setOn((v) => !v);
    window.addEventListener(FOCUS_TOGGLE_EVENT, toggle);
    return () => window.removeEventListener(FOCUS_TOGGLE_EVENT, toggle);
  }, []);

  if (!on || isTestRunRoute(path)) return null;
  return (
    <button type="button" onClick={() => setOn(false)} className="btn-ghost focus-exit !min-h-10 text-sm" aria-label="Leave focus mode and show the menu">
      <Icon name="home" size={16} />Menu
    </button>
  );
}
