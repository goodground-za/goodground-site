"use client";

import Link from "next/link";
import { useRef } from "react";

import { site } from "@/content/site";
import { mainLinks } from "./links";

/** Phone menu: a full-screen dialog, so focus, Escape and scroll lock come from the browser. */
export function Menu() {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();
  return (
    <>
      <button type="button" className="so-menu-btn" aria-haspopup="dialog" onClick={() => ref.current?.showModal()}>
        Menu
      </button>
      <dialog ref={ref} className="so-menu" aria-label="Menu">
        <div className="so-menu__top">
          <Link href="/" className="so-logo" onClick={close} aria-label="GoodGround, home" />
          <button type="button" className="so-menu-btn" onClick={close}>
            Close
          </button>
        </div>
        <svg className="so-menu__line" viewBox="0 0 390 640" aria-hidden="true">
          <path pathLength={1} d="M26 4 V400 A44 44 0 0 0 70 444 H314 A44 44 0 0 1 358 488 V504" />
        </svg>
        <nav aria-label="Menu">
          <ul>
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={close}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link href="/start-project" className="so-btn white" onClick={close}>
          Start my website
        </Link>
        <a href={site.whatsapp.link} className="so-link">
          WhatsApp us
        </a>
      </dialog>
    </>
  );
}
