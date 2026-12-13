import type { KeyboardEvent } from "react";

/** Arrow-key movement across a wrapping grid of [data-cell] buttons. */
export function gridKeyNav(e: KeyboardEvent<HTMLElement>) {
  if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
  const cells = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-cell]"));
  const i = cells.indexOf(document.activeElement as HTMLElement);
  if (i < 0 || cells.length === 0) return;
  const top0 = cells[0].offsetTop;
  let cols = cells.findIndex((c) => c.offsetTop !== top0);
  if (cols < 1) cols = cells.length;
  let n = i;
  if (e.key === "ArrowRight") n = i + 1;
  else if (e.key === "ArrowLeft") n = i - 1;
  else if (e.key === "ArrowDown") n = i + cols;
  else if (e.key === "ArrowUp") n = i - cols;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = cells.length - 1;
  e.preventDefault();
  cells[Math.max(0, Math.min(cells.length - 1, n))]?.focus();
}
