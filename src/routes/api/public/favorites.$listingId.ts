import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiPut } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/favorites/$listingId")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "addFavorite",
        input: z.object({ listingId: z.guid() }),
        output: z.object({ isFavorite: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase
            .from("favorites")
            .upsert(
              { user_id: userId, listing_id: input.listingId },
              { onConflict: "user_id,listing_id", ignoreDuplicates: true },
            );
          if (error) throw error;
          return { isFavorite: true };
        },
      }),
      apiDelete({
        name: "removeFavorite",
        input: z.object({ listingId: z.guid() }),
        output: z.object({ isFavorite: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase
            .from("favorites")
            .delete()
            .eq("user_id", userId)
            .eq("listing_id", input.listingId);
          if (error) throw error;
          return { isFavorite: false };
        },
      }),
    ),
  },
});