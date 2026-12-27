import {useEffect,type RefObject} from "react";

const marker = "[data-chapter-stop]";

export function prepareSpread(section: Element) {
  if (!section.closest("[data-reserve]")) return;
  const stop = section.matches(marker) ? section : section.querySelector(marker);
  stop?.setAttribute("data-prepared", "yes");
}

/**
 * The language reveal has a compositor animation of its own. Give that first
 * paint priority, then shape the reading sections at rest. Preparing the text
 * and the drawings on different frames also keeps a browser collecting page
 * metadata from laying out every deferred chapter in one synchronous task.
 * A direct link, print or free reading mode uses the whole document.
 */
export function usePagePreparation(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const page = root.current;
    if (!page || !enabled) return;
    const pages = Array.from(page.querySelectorAll<HTMLElement>(marker));
    const stage = page.querySelector<HTMLElement>("#factory");
    let idle = 0, timer = 0, index = 0;
    const close = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        prepareSpread(e.target);
        close.unobserve(e.target);
      }
    }, {rootMargin: "58% 0px"});
    for (const item of pages) close.observe(item);

    function schedule() {
      while (index < pages.length && pages[index].dataset.prepared === "yes") index++;
      if (index === pages.length) return;
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(layout, {timeout: 210});
      else timer = window.setTimeout(layout, 34);
    }
    function layout() {
      if (document.hidden || stage?.dataset.moving === "true" || stage?.hasAttribute("data-passage") ||
          page?.dataset.chapterPhase === "travel" || page?.hasAttribute("data-lens")) {
        timer = window.setTimeout(schedule, 88);
        return;
      }
      const item = pages[index];
      if (!item.dataset.prepared) item.dataset.prepared = "copy";
      else {
        item.dataset.prepared = "yes";
        index++;
      }
      timer = window.setTimeout(schedule, 65);
    }
    // Make every word locatable when using the browser's native Find command.
    function find(event:KeyboardEvent) {
      if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") || event.key === "F3") {
        for (const item of pages) item.dataset.prepared = "yes";
      }
    }
    document.addEventListener("keydown", find, true);
    schedule();
    return () => {
      close.disconnect();
      document.removeEventListener("keydown", find, true);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [root, enabled]);
}
