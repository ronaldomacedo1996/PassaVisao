import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { MAX_PHOTOS_PER_LISTING } from "@/lib/api-schemas/marketplace";
import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { LISTING_PHOTOS_BUCKET } from "@/lib/listing-photos.server";

const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

export const Route = createFileRoute("/api/public/listings/$id/photos")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "addListingPhoto",
        input: z.object({
          id: z.guid(),
          contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
          // About 4 MB of image once decoded.
          base64: z.string().min(100).max(5_600_000),
        }),
        output: z.object({ count: z.number().int() }),
        handler: async ({ input, supabase, userId }) => {
          const listing = await supabase
            .from("listings")
            .select("id")
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (listing.error) throw listing.error;
          if (!listing.data) throw apiError(404, "Anúncio não encontrado");
          const existing = await supabase
            .from("listing_images")
            .select("id", { count: "exact", head: true })
            .eq("listing_id", input.id);
          const count = existing.count ?? 0;
          if (count >= MAX_PHOTOS_PER_LISTING) throw apiError(400, "Limite de fotos atingido");
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(atob(input.base64), (char) => char.charCodeAt(0));
          } catch {
            throw apiError(400, "Foto inválida");
          }
          const path = `${userId}/${input.id}/${Date.now()}-${count}.${EXTENSIONS[input.contentType]}`;
          const upload = await supabase.storage
            .from(LISTING_PHOTOS_BUCKET)
            .upload(path, bytes, { contentType: input.contentType });
          if (upload.error) throw upload.error;
          const { error } = await supabase
            .from("listing_images")
            .insert({ listing_id: input.id, path, position: count });
          if (error) throw error;
          return { count: count + 1 };
        },
      }),
    ),
  },
});