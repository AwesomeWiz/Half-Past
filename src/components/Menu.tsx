import {
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { menu, priceLabel } from "../data/menu";
import { gsap, motion, reduced } from "../lib/motion";
import { Photo } from "./Photo";
import { LineMask } from "./LineMask";

const mobileQuery = matchMedia("(max-width:760px)");
function subscribe(fn: () => void) {
  mobileQuery.addEventListener("change", fn);
  return () => mobileQuery.removeEventListener("change", fn);
}
export function Menu() {
  const [active, setActive] = useState(0);
  const mobile = useSyncExternalStore(subscribe, () => mobileQuery.matches);
  const tabs = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const previous = useRef(0);
  const controls = useRef<(HTMLButtonElement | null)[]>([]);
  useLayoutEffect(() => {
    if (!tabs.current || !panels.current) return;
    const cards = Array.from(tabs.current.children);
    const contents = Array.from(panels.current.children);
    const old = previous.current;
    const animate = old !== active && !reduced();
    previous.current = active;
    const handles = cards.map((card, i) =>
      gsap.to(card, {
        flexGrow: i === active ? (mobile ? 4.7 : 4.4) : 1,
        duration: animate ? motion.carousel : 0,
        ease: motion.switchEase,
        overwrite: true,
      }),
    );
    controls.current.forEach((button) => {
      if (button)
        handles.push(
          gsap.to(button, {
            autoAlpha: button.disabled ? 0 : 1,
            duration: animate ? 0.2 : 0,
            overwrite: true,
          }),
        );
    });
    contents.forEach((node, i) => {
      if (i === active) {
        gsap.set(node, { visibility: "visible" });
        const title = node.querySelector(".line-mask > *");
        const rows = node.querySelectorAll("li");
        handles.push(
          gsap.fromTo(
            title,
            { yPercent: animate ? (active > old ? 74 : -74) : 0 },
            {
              yPercent: 0,
              duration: animate ? 0.4 : 0,
              ease: motion.ease,
              overwrite: true,
            },
          ),
          gsap.fromTo(
            rows,
            { opacity: animate ? 0 : 1, y: animate ? 6 : 0 },
            {
              opacity: 1,
              y: 0,
              delay: animate ? 0.075 : 0,
              stagger: animate ? 0.018 : 0,
              duration: animate ? 0.28 : 0,
              ease: motion.ease,
              overwrite: true,
            },
          ),
        );
        handles.push(
          gsap.fromTo(
            node,
            { opacity: animate ? 0 : 1, y: animate ? 5 : 0 },
            {
              opacity: 1,
              y: 0,
              delay: animate ? 0.09 : 0,
              duration: animate ? 0.32 : 0,
              overwrite: true,
            },
          ),
        );
      } else if (i === old && animate) {
        handles.push(
          gsap.to(node, {
            autoAlpha: 0,
            y: -4,
            duration: 0.1,
            overwrite: true,
          }),
        );
      } else gsap.set(node, { autoAlpha: 0 });
    });
    return () => handles.forEach((t) => t.kill());
  }, [active, mobile]);
  function keydown(e: KeyboardEvent, index: number) {
    const offset = mobile
      ? ["ArrowUp", "ArrowDown"]
      : ["ArrowLeft", "ArrowRight"];
    let next = index;
    if (e.key === offset[0]) next = Math.max(0, index - 1);
    else if (e.key === offset[1]) next = Math.min(menu.length - 1, index + 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = menu.length - 1;
    else return;
    e.preventDefault();
    setActive(next);
    (tabs.current?.children[next] as HTMLElement)?.focus();
  }
  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="menu-section"
      tabIndex={-1}
    >
      <div className="section-row">
        <h2 id="menu-heading">
          <LineMask>The Menu</LineMask>
        </h2>
        <a
          className="button"
          download="Half-Past-Menu.pdf"
          href="/downloads/Half-Past-Menu.pdf"
        >
          Download Menu
        </a>
      </div>
      <div className="menu-body">
        <div
          ref={tabs}
          role="tablist"
          aria-orientation={mobile ? "vertical" : "horizontal"}
          aria-label="Menu categories"
          className="categories reveal"
        >
          {menu.map((c, i) => (
            <button
              type="button"
              role="tab"
              id={"tab-" + c.id}
              aria-selected={i === active}
              aria-controls={"panel-" + c.id}
              tabIndex={i === active ? 0 : -1}
              key={c.id}
              onClick={() => setActive(i)}
              onKeyDown={(e) => keydown(e, i)}
              className="category"
            >
              <span className="card-art">
                <Photo
                  name={c.id}
                  alt=""
                  sizes="(max-width:760px) 94vw, 45vw"
                />
              </span>
              <span className="category-label">{c.name}</span>
            </button>
          ))}
        </div>
        <div className="menu-result">
          {[-1, 1].map((step, slot) => {
            const next = active + step;
            const unavailable = next < 0 || next >= menu.length;
            return (
              <button
                key={step}
                ref={(el) => {
                  controls.current[slot] = el;
                }}
                type="button"
                className={"menu-arrow " + (step < 0 ? "previous" : "next")}
                aria-label={
                  step < 0 ? "Previous menu category" : "Next menu category"
                }
                disabled={unavailable}
                aria-hidden={unavailable}
                onClick={(event) => {
                  if (
                    (next === 0 || next === menu.length - 1) &&
                    document.activeElement === event.currentTarget
                  ) {
                    controls.current[1 - slot]?.focus({ preventScroll: true });
                  }
                  setActive(next);
                }}
              >
                <svg viewBox="0 0 24 32" aria-hidden="true">
                  <path
                    d={step < 0 ? "M18 3 5 16l13 13" : "m6 3 13 13L6 29"}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </button>
            );
          })}
          <div ref={panels} className="panels">
            {menu.map((c, i) => (
              <div
                key={c.id}
                role="tabpanel"
                id={"panel-" + c.id}
                aria-labelledby={"tab-" + c.id}
                aria-hidden={i !== active}
                inert={i !== active}
                tabIndex={i === active ? 0 : -1}
                className="menu-panel"
              >
                <h3>
                  <LineMask>{c.name}</LineMask>
                </h3>
                <ul
                  className="price-list"
                  style={{
                    gridTemplateRows:
                      "repeat(" + Math.ceil(c.items.length / 2) + ", auto)",
                  }}
                >
                  {c.items.map((item) => (
                    <li key={item.name}>
                      <span>{item.name}</span>
                      <span className="price">{priceLabel(item.price)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <span className="sr-only" role="status">
            {menu[active].name}
          </span>
        </div>
      </div>
    </section>
  );
}
