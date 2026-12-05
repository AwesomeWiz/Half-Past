import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Header, Footer } from "./components/Layout";
import { Logo } from "./components/Photo";
import { Home } from "./pages/Home";
import { FindUs } from "./pages/FindUs";
import { gsap, motion, reduced, ScrollTrigger, useGSAP } from "./lib/motion";
import { routes } from "./data/site";

function firstVisit() {
  if (reduced() || window.location.hash) return false;
  try {
    return !sessionStorage.getItem("half-past:intro");
  } catch {
    return true;
  }
}
const positions = new Map<string, number>();
export function App() {
  const location = useLocation();
  const navType = useNavigationType();
  const find = location.pathname.replace(/\/$/, "") === "/find-us";
  const root = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const currentKey = useRef(location.key);
  const [splash, setSplash] = useState(firstVisit);
  const firstSplash = useRef(splash);
  const initialRoute = useRef(location.key);
  const currentPage = useRef(location.pathname);
  useEffect(() => {
    if (!splash) return;
    try {
      sessionStorage.setItem("half-past:intro", "seen");
    } catch {
      /* Private storage may be unavailable. */
    }
    const done = () => {
      firstSplash.current = false;
      setSplash(false);
    };
    const timeout = setTimeout(done, 2100);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", done);
    const tl = gsap
      .timeline()
      .from(intro.current?.querySelector("img") ?? [], {
        autoAlpha: 0,
        y: 10,
        duration: 0.56,
        ease: motion.ease,
      });
    const photo =
      root.current?.querySelector<HTMLImageElement>(".entry-photo img");
    let alive = true;
    const exit = () => {
      if (alive)
        tl.to(
          intro.current,
          {
            clipPath: "inset(0 0 100% 0)",
            duration: 0.68,
            ease: motion.switchEase,
            onComplete: done,
          },
          Math.max(0.73, tl.time()),
        );
    };
    void (photo?.decode() ?? Promise.resolve()).then(exit, exit);
    return () => {
      alive = false;
      clearTimeout(timeout);
      tl.kill();
      media.removeEventListener("change", done);
    };
  }, [splash]);
  useLayoutEffect(() => {
    const meta = find ? routes.find : routes.home;
    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", meta.description);
    for (const [key, value] of Object.entries({
      title: meta.title,
      description: meta.description,
      image:
        (import.meta.env.VITE_SITE_ORIGIN || "").replace(/\/$/, "") +
        meta.image,
    }))
      document
        .querySelector('meta[property="og:' + key + '"]')
        ?.setAttribute("content", value);
  }, [find]);
  useLayoutEffect(() => {
    const restore = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const save = () => positions.set(currentKey.current, window.scrollY);
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      window.removeEventListener("scroll", save);
      history.scrollRestoration = restore;
    };
  }, []);
  useLayoutEffect(() => {
    currentKey.current = location.key;
    const target = location.hash
      ? document.getElementById(location.hash.slice(1))
      : null;
    const main = document.getElementById("main");
    const stored = navType === "POP" ? positions.get(location.key) : undefined;
    if (location.key !== initialRoute.current || target)
      (target ?? main)?.focus({ preventScroll: true });
    const jump = () => {
      if (stored !== undefined) window.scrollTo(0, stored);
      else if (target) target.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
    };
    jump();
    // Finalise a direct hash landing after the local display font settles.
    let alive = true;
    if (target && document.fonts.status === "loading")
      void document.fonts.ready.then(() => {
        if (alive) jump();
      });
    return () => {
      alive = false;
    };
  }, [location.key, location.hash, navType]);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const routeChange = currentPage.current !== location.pathname;
      currentPage.current = location.pathname;
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const delay =
          firstSplash.current && location.key === initialRoute.current
            ? 0.77
            : routeChange
              ? 0.18
              : 0;
        const timeline = gsap.timeline({ defaults: { ease: motion.ease } });
        if (routeChange)
          timeline.fromTo(
            ".route-wipe",
            { clipPath: "inset(0 0 0 0)" },
            {
              clipPath: "inset(0 100% 0 0)",
              duration: 0.5,
              ease: motion.switchEase,
            },
            0,
          );
        timeline
          .from(
            ".entry-photo",
            { clipPath: "inset(0 0 0 100%)", duration: motion.image },
            delay,
          )
          .from(".bar", { opacity: 0, y: -5, duration: 0.45 }, delay + 0.05)
          .from(
            ".entry",
            { opacity: 0, y: 15, duration: 0.66, stagger: 0.075 },
            delay + 0.12,
          );
        // Animate on entry so offscreen content remains available before scrolling.
        root.current
          ?.querySelectorAll<HTMLElement>(
            ".reveal,.photo-reveal,.seal,.footer-info,.wordmark img",
          )
          .forEach((el) => {
            ScrollTrigger.create({
              trigger: el,
              start: "top 97%",
              once: true,
              onEnter: () => {
                if (el.classList.contains("photo-reveal")) {
                  gsap.from(el, {
                    clipPath: el.classList.contains("space-two")
                      ? "inset(0 100% 0 0)"
                      : "inset(0 0 12% 0)",
                    opacity: 0.45,
                    duration: motion.image,
                    ease: motion.ease,
                  });
                  gsap.from(el.firstElementChild, {
                    scale: 1.04,
                    duration: motion.image,
                    ease: motion.ease,
                  });
                } else if (el.classList.contains("seal"))
                  gsap.from(el, {
                    rotation: 12,
                    opacity: 0,
                    duration: motion.reveal,
                  });
                else
                  gsap.from(el, {
                    opacity: 0.2,
                    y: el.parentElement?.className === "wordmark" ? 32 : 12,
                    duration: motion.reveal,
                    ease: motion.ease,
                    clearProps: "transform,opacity",
                  });
              },
            });
          });
      });
      let alive = true;
      void document.fonts.ready.then(() => {
        if (alive) ScrollTrigger.refresh();
      });
      return () => {
        alive = false;
        mm.revert();
      };
    },
    { scope: root, dependencies: [find], revertOnUpdate: true },
  );
  return (
    <>
      <div ref={root} inert={splash}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/find-us" element={<FindUs />} />
          </Routes>
        </main>
        <Footer />
        <div className="route-wipe" aria-hidden="true" />
      </div>
      {splash && (
        <div className="splash" ref={intro} aria-hidden="true">
          <Logo cream />
        </div>
      )}
    </>
  );
}
