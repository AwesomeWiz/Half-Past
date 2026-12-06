import { gsap, motion } from "./motion";

export function editorialMotion(page: HTMLElement) {
  const select = gsap.utils.selector(page);
  const enter = (trigger: Element, start = "top 93%") => ({
    trigger,
    start,
    once: true,
  });
  const section = page.querySelector<HTMLElement>(".story");
  if (section) {
    const words = section.querySelectorAll(".story-word");
    // Untouched words inherit the starting ink while the stagger reaches them.
    gsap.set(section, { color: "#A2A698" });
    gsap.fromTo(
      words,
      { color: "#A2A698" },
      {
        color: "#F3EFE6",
        ease: "none",
        duration: 4,
        stagger: 1,
        scrollTrigger: {
          id: "story-reading",
          trigger: section,
          start: "top 70%",
          end: "bottom 102%",
          scrub: 0.14,
          invalidateOnRefresh: true,
        },
      },
    );
    gsap.from(section.querySelector(".nets"), {
      clipPath: "inset(0 0 0 30%)",
      immediateRender: false,
      duration: 0.85,
      ease: motion.ease,
      scrollTrigger: enter(section.querySelector(".nets")!),
    });
  }
  for (const heading of select("h2:has(.line-mask),.space-close")) {
    gsap.from(heading.querySelectorAll(".line-mask > *"), {
      yPercent: 108,
      stagger: 0.09,
      duration: 0.75,
      ease: "power4.out",
      scrollTrigger: enter(heading),
    });
  }
  for (const el of select(".reveal,.section-row .button")) {
    gsap.from(el, {
      y: 12,
      immediateRender: false,
      duration: 0.58,
      ease: motion.ease,
      scrollTrigger: enter(el),
    });
  }
  const photos = [
    [".space-one", "inset(0 0 32% 0)", 0.9],
    [".space-two", "inset(0 0 0 42%)", 1.03],
    [".space-three", "inset(18% 0 0 0)", 0.82],
  ] as const;
  for (const [selector, clipPath, duration] of photos) {
    const el = page.querySelector(selector);
    if (!el) continue;
    gsap
      .timeline({ scrollTrigger: enter(el) })
      .from(el, { clipPath, duration, ease: motion.ease })
      .from(
        el.firstElementChild,
        { scale: 1.045, duration: duration + 0.08, ease: motion.ease },
        0,
      );
  }
  select(".review").forEach((el: Element, i: number) => {
    gsap
      .timeline({ delay: i * 0.065, scrollTrigger: enter(el) })
      .from(el.querySelector("blockquote"), {
        clipPath: "inset(0 0 100% 0)",
        y: 7,
        duration: 0.56,
        ease: motion.ease,
      })
      .from(
        el.querySelectorAll(".stars,figcaption"),
        { immediateRender: false, y: 5, stagger: 0.08, duration: 0.36 },
        0.18,
      );
  });
  const seal = page.querySelector(".seal");
  if (seal)
    gsap.from(seal, {
      rotation: 17,
      scale: 0.94,
      opacity: 0,
      duration: 0.76,
      ease: motion.ease,
      scrollTrigger: enter(seal),
    });
  const info = page.querySelector(".footer-info")!;
  gsap.from(info.children, {
    y: 14,
    opacity: 0.78,
    duration: 0.6,
    stagger: 0.075,
    ease: motion.ease,
    scrollTrigger: enter(info),
  });
  const mark = page.querySelector(".wordmark")!;
  gsap.from(mark.firstElementChild, {
    yPercent: 80,
    duration: 1.02,
    ease: "power4.out",
    scrollTrigger: enter(mark, "top 98%"),
  });
}
