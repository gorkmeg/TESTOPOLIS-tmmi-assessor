import { notFound } from "next/navigation";
import type { MissionId } from "@/types/mission";
import { MISSIONS, MISSION_ORDER } from "@/data/missions";
import { MissionRoom } from "@/components/missions/MissionRoom";

export const dynamicParams = false;

export function generateStaticParams() {
  return MISSION_ORDER.map((id) => ({ id }));
}

export default async function MissionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(id in MISSIONS)) notFound();
  return <MissionRoom missionId={id as MissionId} />;
}
