/**
 * Run `cb` once the page has stopped scrolling.
 *
 * The site scrolls smoothly (html { scroll-behavior: smooth }), so when a
 * page is opened at /path#anchor the browser is still gliding towards the
 * anchor while our components mount. Chromium re-targets that glide by the
 * delta of any scroll issued meanwhile, which overshoots. Waiting for the
 * glide to finish and then correcting is the reliable order.
 */
export function whenScrollSettles(cb: () => void, maxWaitMs = 3000): () => void {
  let last = Number.NaN;
  let still = 0;
  let waited = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const STEP = 50;
  const tick = () => {
    const y = window.scrollY;
    still = y === last ? still + 1 : 0;
    last = y;
    waited += STEP;
    if (still >= 3 || waited >= maxWaitMs) {
      timer = null;
      cb();
      return;
    }
    timer = setTimeout(tick, STEP);
  };
  timer = setTimeout(tick, STEP);
  return () => {
    if (timer) clearTimeout(timer);
  };
}

/** Put an element at the top of the viewport (honouring its scroll-margin) without animation. */
export function landOn(el: Element | null) {
  el?.scrollIntoView({ block: "start", behavior: "instant" });
}
