import { notFound } from "next/navigation";
import type { MissionId } from "@/types/mission";
import { MISSIONS, MISSION_ORDER } from "@/data/missions";
import { MissionResults } from "@/components/missions/MissionResults";

export const dynamicParams = false;

export function generateStaticParams() {
  return MISSION_ORDER.map((id) => ({ id }));
}

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(id in MISSIONS)) notFound();
  return <MissionResults missionId={id as MissionId} />;
}
