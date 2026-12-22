import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ListingCard } from "@/lib/api-schemas/marketplace";
import { apiGet, apiHandlers } from "@/lib/api-route";
import { signPhotoPaths } from "@/lib/listing-photos.server";
import { CARD_COLUMNS, toListingCard } from "@/lib/listings.server";

export const Route = createFileRoute("/api/public/my-listings")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyListings",
        output: z.object({ listings: z.array(ListingCard) }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("listings")
            .select(CARD_COLUMNS)
            .eq("user_id", userId)
            .neq("status", "removed")
            .order("created_at", { ascending: false })
            .limit(100);
          if (error) throw error;
          const urls = await signPhotoPaths(data.map((row) => row.listing_images[0]?.path));
          return { listings: data.map((row) => toListingCard(row, urls)) };
        },
      }),
    ),
  },
});