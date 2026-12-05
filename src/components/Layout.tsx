import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { nav, site } from "../data/site";
import { Logo } from "./Photo";

function NavLinks({
  start = 0,
  end = 4,
  close,
}: {
  start?: number;
  end?: number;
  close?: () => void;
}) {
  const location = useLocation();
  return nav.slice(start, end).map(([label, path]) => (
    <Link
      className="navlink"
      aria-current={
        location.pathname + location.hash === path
          ? location.hash
            ? "location"
            : "page"
          : undefined
      }
      onClick={close}
      key={path}
      to={path}
    >
      {label}
    </Link>
  ));
}
export function Header() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLElement>(null);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.key]);
  useEffect(() => {
    if (!open) return;
    dropdown.current?.querySelector("a")?.focus();
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    const desktop = matchMedia("(min-width: 761px)");
    const close = () => setOpen(false);
    const outside = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target))
        close();
    };
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <header ref={header} className="header">
      <nav aria-label="Main navigation" className="bar">
        <NavLinks end={2} />
        <Link className="home-logo" to="/" aria-label="HALF PAST. home">
          <Logo />
        </Link>
        <NavLinks start={2} />
        <button
          ref={toggle}
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}{" "}
          <span aria-hidden="true">{open ? "×" : "☰"}</span>
        </button>
      </nav>
      <nav
        ref={dropdown}
        aria-label="Mobile navigation"
        className="mobile-nav"
        id="mobile-nav"
        hidden={!open}
      >
        <NavLinks close={() => setOpen(false)} />
      </nav>
    </header>
  );
}
export function Socials() {
  return (
    <div className="socials">
      {site.social.map((s) =>
        s.url ? (
          <a key={s.name} href={s.url} rel="noreferrer" target="_blank">
            {s.name} ↗
          </a>
        ) : (
          <span key={s.name} title="Fictional café · demo social profile">
            {s.name}
          </span>
        ),
      )}
    </div>
  );
}
export function Telephone() {
  return site.telephoneHref ? (
    <a href={site.telephoneHref}>{site.telephone}</a>
  ) : (
    <span title="Concept project · example number">{site.telephone}</span>
  );
}
export function Directions({ button = false }: { button?: boolean }) {
  return (
    <a
      className={button ? "button" : "directions"}
      href={site.directions}
      target="_blank"
      rel="noreferrer"
    >
      Get Directions{button ? " ↗" : ""}
    </a>
  );
}
export function Address() {
  const { street, area, city, state, postcode } = site.address;
  return (
    <address>
      Half Past Cafe,
      <br />
      {street},<br />
      {area},<br />
      {city}, {state}
      <br />
      {postcode}
    </address>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-info">
        <div>
          <Link to="/" aria-label="HALF PAST. home">
            <Logo cream />
          </Link>
          <p>
            {site.days}
            <br />
            {site.hours}
          </p>
          <Telephone />
        </div>
        <div>
          <Directions />
          <Address />
        </div>
        <nav aria-label="Footer navigation">
          <NavLinks />
        </nav>
        <Socials />
      </div>
      <small className="disclosure">
        Fictional café concept · Contact and social details are illustrative.
      </small>
      <div className="wordmark">
        <img
          src="/art/wordmark-cream.svg"
          width="1509"
          height="145"
          alt="HALF PAST."
        />
      </div>
    </footer>
  );
}
