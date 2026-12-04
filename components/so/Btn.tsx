import Link from "next/link";
import type { ReactNode } from "react";

export function Btn({ href, tone = "white", children }: { href: string; tone?: "white" | "blue"; children: ReactNode }) {
  const cls = `so-btn ${tone}`;
  return /^(https?:|mailto:)/.test(href) ? (
    <a href={href} className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
