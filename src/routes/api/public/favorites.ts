import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ListingCard } from "@/lib/api-schemas/marketplace";
import { apiGet, apiHandlers } from "@/lib/api-route";
import { signPhotoPaths } from "@/lib/listing-photos.server";
import { CARD_COLUMNS, toListingCard } from "@/lib/listings.server";

export const Route = createFileRoute("/api/public/favorites")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listFavorites",
        output: z.object({ listings: z.array(ListingCard) }),
        handler: async ({ supabase, userId }) => {
          const favorites = await supabase
            .from("favorites")
            .select("listing_id, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(100);
          if (favorites.error) throw favorites.error;
          const ids = favorites.data.map((row) => row.listing_id);
          if (ids.length === 0) return { listings: [] };
          const { data, error } = await supabase
            .from("listings")
            .select(CARD_COLUMNS)
            .in("id", ids)
            .neq("status", "removed");
          if (error) throw error;
          const urls = await signPhotoPaths(data.map((row) => row.listing_images[0]?.path));
          const byId = new Map(data.map((row) => [row.id, row]));
          return {
            listings: ids.flatMap((id) => {
              const row = byId.get(id);
              return row ? [toListingCard(row, urls)] : [];
            }),
          };
        },
      }),
    ),
  },
});