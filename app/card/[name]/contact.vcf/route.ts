import { findCard, team } from "@/content/team";
import { buildVCard } from "@/lib/vcard";

// Built once per team member at deploy time; /<slug>-business-card/contact.vcf (see next.config.ts).
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => team.map((t) => ({ name: t.slug }));

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const card = findCard(name);
  if (!card) return new Response("Not found", { status: 404 });
  return new Response(await buildVCard(card), {
    headers: {
      // text/vcard opens the "add contact" sheet on iPhone and Contacts on Android.
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `inline; filename="${card.name.replace(/[^A-Za-z0-9 -]/g, "")}.vcf"`,
    },
  });
}
