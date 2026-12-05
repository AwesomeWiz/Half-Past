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
    contents.forEach((node, i) => {
      if (i === active) {
        gsap.set(node, { visibility: "visible" });
        const title = node.querySelector(".line-mask > *");
        const rows = node.querySelectorAll("li");
        handles.push(
          gsap.fromTo(
            title,
            { yPercent: animate ? 74 : 0 },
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
    if (e.key === offset[0]) next = (index + menu.length - 1) % menu.length;
    else if (e.key === offset[1]) next = (index + 1) % menu.length;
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
                  sizes="(max-width:760px) 94vw, 35vw"
                />
              </span>
              <span className="category-label">{c.name}</span>
            </button>
          ))}
        </div>
        <div className="menu-result">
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
          <button
            type="button"
            className="next"
            aria-label="Next menu category"
            onClick={() => setActive((i) => (i + 1) % menu.length)}
          >
            <svg viewBox="0 0 32 48" aria-hidden="true">
              <path
                d="M5 3l20 21L5 45"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
              />
            </svg>
          </button>
          <span className="sr-only" role="status">
            {menu[active].name}
          </span>
        </div>
      </div>
    </section>
  );
}
