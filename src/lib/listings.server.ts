import type { z } from "zod/v4";

import type { ListingCard } from "@/lib/api-schemas/marketplace";

export const CARD_COLUMNS =
  "id, title, kind, price_cents, condition, category_id, neighborhood_id, status, is_demo, views_count, created_at, neighborhoods(name), listing_images(path, position)" as const;

export interface CardRow {
  id: string;
  title: string;
  kind: string;
  price_cents: number | null;
  condition: string | null;
  category_id: string;
  neighborhood_id: string;
  status: string;
  is_demo: boolean;
  views_count: number;
  created_at: string;
  neighborhoods: { name: string } | null;
  listing_images: { path: string; position: number }[];
}

export function sortedPaths(row: Pick<CardRow, "listing_images">): string[] {
  return [...row.listing_images].sort((a, b) => a.position - b.position).map((image) => image.path);
}

export function toListingCard(row: CardRow, urls: Map<string, string>): z.input<typeof ListingCard> {
  const first = sortedPaths(row)[0];
  return {
    id: row.id,
    title: row.title,
    kind: row.kind as z.input<typeof ListingCard>["kind"],
    priceCents: row.price_cents,
    condition: row.condition as z.input<typeof ListingCard>["condition"],
    categoryId: row.category_id,
    neighborhoodId: row.neighborhood_id,
    neighborhoodName: row.neighborhoods?.name ?? "",
    imageUrl: first ? (urls.get(first) ?? null) : null,
    status: row.status as z.input<typeof ListingCard>["status"],
    isDemo: row.is_demo,
    viewsCount: row.views_count,
    createdAt: new Date(row.created_at).toISOString(),
  };
}