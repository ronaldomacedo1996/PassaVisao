import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ReportReason } from "@/lib/api-schemas/marketplace";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/reports")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "reportListing",
        input: z.object({
          listingId: z.guid(),
          reason: ReportReason,
          details: z.string().trim().max(1000).optional(),
        }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase
            .from("reports")
            .upsert(
              {
                reporter_id: userId,
                listing_id: input.listingId,
                reason: input.reason,
                details: input.details ?? "",
              },
              { onConflict: "reporter_id,listing_id", ignoreDuplicates: true },
            );
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});