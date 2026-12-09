import type { Tone } from "@/components/v3/ui";

/**
 * The projects on /work, in the order shown there. Also listed at the bottom of every team
 * business card (components/v3/card), so a new project shows up in both.
 * Keep `kind` honest: "Client build" only for a paying client's live site.
 */
export const work: { tone: Tone; slug: string; src: string; name: string; kind: string; text: string }[] = [
  { tone: "purple", slug: "renovation-solutions", src: "/so/renovation.webp", name: "Renovation Solutions", kind: "Client build", text: "A renovation contractor in Brackenfell, with five real jobs shown in full." },
  { tone: "navy", slug: "point-break-surf", src: "/so/point-break.webp", name: "Point Break Surf Academy", kind: "Concept build", text: "A surf school in Jeffreys Bay, with an instant lesson quote." },
  { tone: "ink", slug: "b3tter-bottle", src: "/so/b3tter.webp", name: "B3TTER", kind: "Concept build", text: "A product page for an insulated bottle." },
  { tone: "butter", slug: "sunbird-early-learners", src: "/so/sunbird.webp", name: "Sunbird Early Learners", kind: "Concept build", text: "A preschool in Somerset West, with visits booked online." },
];
