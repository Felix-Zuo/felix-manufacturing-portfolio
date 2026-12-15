import { useEffect, type RefObject } from "react";

const candidates = "[data-reveal],h2,h3,p,figure,blockquote,[data-career],article > a";
const stationary = "[data-reading-static],#factory,#presentation,dialog,[aria-live],table,svg,button,select,summary";

/** Enhances the native document. Every item remains readable before observation. */
export function useReadingMotion(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const page = root.current;
    if (!page || !enabled || !("IntersectionObserver" in window)) return;
    page.setAttribute("data-reading-motion", "true");
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const shown = new WeakSet<HTMLElement>();
    const observer = new IntersectionObserver(entries => {
      const slots = new Map<Element, number>();
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) =>
        a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
      for (const entry of visible) {
        const el = entry.target as HTMLElement;
        shown.add(el);
        observer.unobserve(el);
        if (!preference.matches && !el.matches(":focus-within")) {
          // A camera plane already moves its type and artwork together. A
          // delayed paragraph fade would replay when the plane is released.
          if (el.hasAttribute("data-reveal")) el.setAttribute("data-entered", "true");
          if (el.closest("[data-camera-plane]")) continue;
          const section = el.closest("section,footer") || page;
          const slot = slots.get(section) ?? 0;
          slots.set(section, slot + 1);
          const beat = Math.min(3, Math.max(slot, Number(el.dataset.delay) || 0));
          el.style.setProperty("--reading-delay", beat * 45 + "ms");
          // Authored exhibits keep their local print/count-card entrance once
          // the shared paragraph fade has finished.
          el.dataset.readingEntry = el.dataset.reveal || (el.matches("h2,h3") ? "title" : el.tagName === "FIGURE" ? "card" : "text");
        }
      }
    }, { rootMargin: "0px 0px 2% 0px" });

    function enroll(el: HTMLElement) {
      if (shown.has(el) || !el.closest("main,footer") || el.closest(stationary)) return;
      // An exhibit or a marked block enters as one piece, including its type.
      if (el.parentElement?.closest("[data-reveal],figure,blockquote,[data-career]")) return;
      if (preference.matches) return;
      observer.observe(el);
    }
    function visit(node: Element, act: (el: HTMLElement) => void) {
      if (node instanceof HTMLElement && node.matches(candidates)) act(node);
      node.querySelectorAll<HTMLElement>(candidates).forEach(act);
    }
    const finish = (el: HTMLElement) => {
      delete el.dataset.readingEntry;
      el.style.removeProperty("--reading-delay");
      observer.unobserve(el);
      shown.add(el);
    };
    const focused = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return;
      for (let el: HTMLElement | null = event.target; el && el !== page; el = el.parentElement) {
        if (el.matches(candidates)) finish(el);
      }
    };
    const end = (event: AnimationEvent) => {
      if (event.animationName.includes("readingEntry") && event.target instanceof HTMLElement && event.target.dataset.readingEntry) {
        finish(event.target);
      }
    };
    const preferenceChanged = () => {
      if (preference.matches) {
        observer.disconnect();
        page.querySelectorAll<HTMLElement>("[data-reading-entry]").forEach(finish);
        page.querySelectorAll("[data-reveal][data-entered]").forEach(el => el.removeAttribute("data-entered"));
      } else visit(page, enroll);
    };
    visit(page, enroll);
    const content = new MutationObserver(records => {
      for (const record of records) {
        record.removedNodes.forEach(node => { if (node instanceof Element) visit(node, el => observer.unobserve(el)); });
        record.addedNodes.forEach(node => { if (node instanceof Element) visit(node, enroll); });
      }
    });
    content.observe(page, { childList: true, subtree: true });
    page.addEventListener("focusin", focused);
    page.addEventListener("animationend", end);
    page.addEventListener("animationcancel", end);
    preference.addEventListener("change", preferenceChanged);

    const nav = [...page.querySelectorAll<HTMLAnchorElement>(":scope > header nav a[href*='#']")]
      .filter(link => link.origin === location.origin && link.pathname === location.pathname);
    const sections = [...page.querySelectorAll<HTMLElement>("main section[id],footer[id]")]
      .filter(section => nav.some(link => link.hash.slice(1) === section.id));
    let positionFrame = 0;
    function indicate() {
      positionFrame = 0;
      const current = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * .25).at(-1)?.id;
      for (const link of nav) {
        if (link.hash.slice(1) === current) link.setAttribute("aria-current", "location");
        else if (link.getAttribute("aria-current") === "location") link.removeAttribute("aria-current");
      }
    }
    function watchPosition() {
      if (!positionFrame) positionFrame = requestAnimationFrame(indicate);
    }
    const locationObserver = new IntersectionObserver(watchPosition);
    window.addEventListener("scroll",watchPosition,{passive:true});
    // A jump from the film to the last page spans thousands of pixels. Cross
    // between the two rendered spreads without flying past the intervening text.
    function jump(event:MouseEvent) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey ||
          event.altKey || event.metaKey || preference.matches || !document.startViewTransition) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      const dest = anchor?.hash && document.getElementById(anchor.hash.slice(1));
      if (!anchor || !dest || anchor.target || !dest.matches("section,footer,article") ||
          Math.abs(dest.getBoundingClientRect().top - 66) < innerHeight * .7) return;
      event.preventDefault();
      document.startViewTransition(() => {
        if (location.hash !== anchor.hash) location.hash = anchor.hash;
        dest.scrollIntoView({block:"start",behavior:"instant"});
        dest.dispatchEvent(new Event("folio-jump",{bubbles:true}));
        indicate();
      });
    }
    page.addEventListener("click",jump);
    if (nav.length) sections.forEach(section => locationObserver.observe(section));
    return () => {
      content.disconnect();
      observer.disconnect();
      locationObserver.disconnect();
      page.removeEventListener("click",jump);
      window.removeEventListener("scroll",watchPosition);
      cancelAnimationFrame(positionFrame);
      page.removeEventListener("focusin", focused);
      page.removeEventListener("animationend", end);
      page.removeEventListener("animationcancel", end);
      preference.removeEventListener("change", preferenceChanged);
      page.querySelectorAll<HTMLElement>("[data-reading-entry]").forEach(finish);
      page.querySelectorAll("[data-reveal][data-entered]").forEach(el => el.removeAttribute("data-entered"));
      page.removeAttribute("data-reading-motion");
    };
  }, [root, enabled]);
}
