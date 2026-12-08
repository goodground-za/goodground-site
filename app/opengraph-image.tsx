import { OG_CONTENT_TYPE, OG_SIZE, renderHomeOgCard } from "@/app/_og/card";

export const alt = "GoodGround: web design, start to finish";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderHomeOgCard();
}
