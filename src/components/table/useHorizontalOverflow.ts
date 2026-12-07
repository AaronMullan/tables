import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether an element's content is wider than the element, and whether any of
 * it is still hidden to the right. Drives the "scroll for more" cue.
 */
export function useHorizontalOverflow(ref: RefObject<HTMLElement>) {
  const [state, setState] = useState({ overflows: false, moreToRight: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const overflows = el.scrollWidth - el.clientWidth > 1;
      const moreToRight =
        overflows && el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setState((prev) =>
        prev.overflows === overflows && prev.moreToRight === moreToRight
          ? prev
          : { overflows, moreToRight }
      );
    };

    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [ref]);

  return state;
}
