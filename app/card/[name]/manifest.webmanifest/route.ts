import { cardPath, findCard, team } from "@/content/team";

// "Add to Home Screen" turns the card into its own app, opening straight to the card.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => team.map((t) => ({ name: t.slug }));

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const card = findCard(name);
  if (!card) return new Response("Not found", { status: 404 });
  const start = cardPath(card.slug);
  const manifest = {
    id: start,
    name: `${card.name} · GoodGround`,
    short_name: card.nickname ?? card.name.split(" ")[0],
    description: `${card.name}, ${card.role} at GoodGround.`,
    start_url: start,
    scope: start,
    display: "standalone",
    background_color: "#005236",
    theme_color: "#005236",
    icons: [
      { src: `/team/${card.slug}-icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `/team/${card.slug}-icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
  };
  return new Response(JSON.stringify(manifest), { headers: { "Content-Type": "application/manifest+json" } });
}
