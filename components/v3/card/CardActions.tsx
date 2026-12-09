"use client";

import { useRef, useState } from "react";

import { Icon } from "@/components/gg/Icon";

/** Share the card's link, or show its QR code for someone standing in front of you. */
export function CardActions({ name, url, qr }: { name: string; url: string; qr: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState("");

  async function share() {
    const data = { title: `${name}, GoodGround`, text: `${name}'s contact details`, url };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link copied");
    } catch (err) {
      // Closing the share sheet is not an error worth showing.
      if ((err as Error)?.name === "AbortError") return;
      setNote("Couldn’t share. Copy the address bar instead.");
    }
    window.setTimeout(() => setNote(""), 2400);
  }

  return (
    <>
      <div className="bc-actions">
        <button type="button" onClick={share}>
          <Icon name="share" size={20} stroke={2} />
          Share card
        </button>
        <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
          <svg className="gg-icon" width="20" height="20" viewBox="0 0 24 24" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3" />
          </svg>
          QR code
        </button>
      </div>
      <p className="bc-note" role="status" aria-live="polite">
        {note}
      </p>

      <dialog
        ref={dialog}
        className="bc-qr"
        aria-labelledby="bc-qr-title"
        onClick={(e) => {
          // A tap on the dimmed backdrop closes it.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="bc-qr__in">
          <h2 id="bc-qr-title">Scan to save my details</h2>
          <div className="bc-qr__code" role="img" aria-label={`QR code linking to ${url}`} dangerouslySetInnerHTML={{ __html: qr }} />
          <p>Point a phone camera at the code.</p>
          <button type="button" onClick={() => dialog.current?.close()}>
            Done
          </button>
        </div>
      </dialog>
    </>
  );
}
