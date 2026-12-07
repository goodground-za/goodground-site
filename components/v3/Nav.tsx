"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const LINKS = [
  { label: "Plans", href: "#plans" },
  { label: "How it works", href: "#how" },
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
];

export function Logo({ className = "" }: { className?: string }) {
  return <span className={`v3-logo ${className}`} role="img" aria-label="GoodGround" />;
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`v3-nav ${open ? "open" : ""}`}>
      <div className="bar">
        <Logo />
        <nav aria-label="Main" className="links">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="acts">
          <Link className="v3-btn lime sm" href="/services/ai-visibility#book">
            Free AI check
          </Link>
          <Link className="v3-btn ink sm" href="/start-project">
            Start my website
          </Link>
        </div>
        <button
          ref={btn}
          type="button"
          className="burger"
          aria-expanded={open}
          aria-controls="v3-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span className="sr">{open ? "Close menu" : "Menu"}</span>
          <i aria-hidden="true" />
          <i aria-hidden="true" />
        </button>
      </div>
      <nav id="v3-menu" aria-label="Menu" className="menu" hidden={!open}>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </Link>
        ))}
        <Link className="v3-btn lime" href="/services/ai-visibility#book" onClick={() => setOpen(false)}>
          Free AI check
        </Link>
        <Link className="v3-btn ink" href="/start-project" onClick={() => setOpen(false)}>
          Start my website
        </Link>
      </nav>
    </header>
  );
}
