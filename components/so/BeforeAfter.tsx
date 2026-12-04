"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

/** The line becomes the handle: drag it (or use the arrow keys) to swap old for new. */
export function BeforeAfter() {
  const [at, setAt] = useState(50);
  return (
    <div className="so-ba" style={{ "--at": `${at}%` } as CSSProperties}>
      <Image src="/so/reno-after.webp" width={1600} height={1066} alt="After: the same house in white, with a new lawn and paving" sizes="95vw" />
      <Image src="/so/reno-before.webp" width={1600} height={900} alt="Before: the house with tan walls, rubble and cut-back plants" sizes="95vw" className="was" />
      <i aria-hidden="true" />
      <input type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))} aria-label="Compare before and after" aria-valuetext={`${at}% before, ${100 - at}% after`} />
      <p aria-hidden="true">
        <span>Before</span>
        <span>After</span>
      </p>
    </div>
  );
}
