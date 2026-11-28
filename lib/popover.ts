/** Only one top-bar popover (profile or notifications) is open at a time: opening one tells the others to close. */
export const POPOVER_EVENT = "qmc-popover";
export const announcePopover = (id: string) => window.dispatchEvent(new CustomEvent(POPOVER_EVENT, { detail: id }));
