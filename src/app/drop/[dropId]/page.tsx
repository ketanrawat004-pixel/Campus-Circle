import React from "react";
import { INITIAL_DAY_ONE_DROPS } from "@/data/sampleData";
import { DropRestaurantsView } from "@/components/DropRestaurantsView";

export function generateStaticParams() {
  return INITIAL_DAY_ONE_DROPS.map((drop) => ({
    dropId: drop.id,
  }));
}

export default async function DropRestaurantsPage({
  params,
}: {
  params: Promise<{ dropId: string }>;
}) {
  const { dropId } = await params;
  return <DropRestaurantsView dropId={dropId} />;
}
