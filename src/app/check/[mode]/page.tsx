import { notFound } from "next/navigation";
import { CheckScreen } from "@/components/game/CheckScreen";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ mode: "pre" }, { mode: "post" }];
}

export default async function CheckPage({ params }: { params: Promise<{ mode: string }> }) {
  const { mode } = await params;
  if (mode !== "pre" && mode !== "post") notFound();
  return <CheckScreen mode={mode} />;
}
