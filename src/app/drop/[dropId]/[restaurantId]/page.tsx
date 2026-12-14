import React from "react";
import {
  DELIVERY_RESTAURANTS,
  INITIAL_DAY_ONE_DROPS,
} from "@/data/sampleData";
import { RestaurantMenuView } from "@/components/RestaurantMenuView";

export function generateStaticParams() {
  return INITIAL_DAY_ONE_DROPS.flatMap((drop) =>
    DELIVERY_RESTAURANTS.map((restaurant) => ({
      dropId: drop.id,
      restaurantId: restaurant.id,
    }))
  );
}

export default async function RestaurantMenuPage({
  params,
}: {
  params: Promise<{ dropId: string; restaurantId: string }>;
}) {
  const { dropId, restaurantId } = await params;
  return <RestaurantMenuView dropId={dropId} restaurantId={restaurantId} />;
}
