// Story screen route. Each QR code points to /spot/<id>. Owner: Frontend B.

import { notFound } from "next/navigation";
import { getSpot, spots } from "@/lib/spots";
import StoryView from "./StoryView";

export function generateStaticParams() {
  return spots.map((s) => ({ id: s.id }));
}

export default async function SpotPage({ params }: PageProps<"/spot/[id]">) {
  const { id } = await params;
  const spot = getSpot(id);
  if (!spot) notFound();
  return <StoryView spot={spot} />;
}
