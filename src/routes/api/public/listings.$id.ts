import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import {
  ListingCondition,
  ListingDetail,
  ListingKind,
  normalizeWhatsapp,
  priceForKind,
  whatsappLink,
} from "@/lib/api-schemas/marketplace";
import type { Database } from "@/integrations/supabase/types";
import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";
import { LISTING_PHOTOS_BUCKET, signPhotoPaths } from "@/lib/listing-photos.server";
import { CARD_COLUMNS, sortedPaths, toListingCard } from "@/lib/listings.server";

const DETAIL_COLUMNS =
  `${CARD_COLUMNS}, description, advertiser_name, contact_whatsapp, user_id, categories(name)` as const;

export const Route = createFileRoute("/api/public/listings/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getListing",
        public: true,
        input: z.object({ id: z.guid() }),
        output: ListingDetail,
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("listings")
            .select(DETAIL_COLUMNS)
            .eq("id", input.id)
            .maybeSingle();
          if (error) throw error;
          if (!data || data.status === "removed") throw apiError(404, "Anúncio não encontrado");
          const isOwner = userId !== null && data.user_id === userId;
          if (!isOwner) await supabase.rpc("increment_listing_views", { _listing_id: input.id });
          let isFavorite = false;
          if (userId) {
            const favorite = await supabase
              .from("favorites")
              .select("listing_id")
              .eq("user_id", userId)
              .eq("listing_id", input.id)
              .maybeSingle();
            isFavorite = Boolean(favorite.data);
          }
          const paths = sortedPaths(data);
          const urls = await signPhotoPaths(paths);
          return {
            ...toListingCard(data, urls),
            description: data.description,
            categoryName: data.categories?.name ?? "",
            imageUrls: paths
              .map((path) => urls.get(path))
              .filter((url): url is string => Boolean(url)),
            advertiserName: data.advertiser_name,
            hasWhatsapp: Boolean(data.contact_whatsapp),
            whatsappUrl: whatsappLink(
              data.contact_whatsapp,
              `Olá! Vi seu anúncio "${data.title}" no PassaVisão. Ainda está disponível?`,
            ),
            isFavorite,
            isOwner,
          };
        },
      }),
      apiPatch({
        name: "updateListing",
        input: z.object({
          id: z.guid(),
          kind: ListingKind.optional(),
          title: z.string().trim().min(3).max(100).optional(),
          description: z.string().trim().max(2000).optional(),
          priceCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
          categoryId: z.guid().optional(),
          neighborhoodId: z.guid().optional(),
          condition: ListingCondition.nullable().optional(),
          whatsapp: z.string().max(30).optional(),
          showWhatsapp: z.boolean().optional(),
          status: z.enum(["active", "paused", "sold"]).optional(),
        }),
        output: z.object({ id: z.guid(), status: z.enum(["active", "paused", "sold", "removed"]) }),
        handler: async ({ input, supabase, userId }) => {
          const current = await supabase
            .from("listings")
            .select("id, kind, user_id")
            .eq("id", input.id)
            .eq("user_id", userId)
            .maybeSingle();
          if (current.error) throw current.error;
          if (!current.data) throw apiError(404, "Anúncio não encontrado");
          const update: Database["public"]["Tables"]["listings"]["Update"] = {};
          const kind = input.kind ?? (current.data.kind as z.infer<typeof ListingKind>);
          if (input.kind) update.kind = input.kind;
          if (input.title !== undefined) update.title = input.title;
          if (input.description !== undefined) update.description = input.description;
          if (input.priceCents !== undefined || input.kind)
            update.price_cents = priceForKind(kind, input.priceCents);
          if (input.categoryId) update.category_id = input.categoryId;
          if (input.neighborhoodId) update.neighborhood_id = input.neighborhoodId;
          if (input.condition !== undefined) update.condition = input.condition;
          if (input.status) update.status = input.status;
          if (input.showWhatsapp === false) update.contact_whatsapp = null;
          if (input.showWhatsapp === true) {
            const whatsapp = normalizeWhatsapp(input.whatsapp);
            if (!whatsapp) throw apiError(400, "WhatsApp inválido");
            update.contact_whatsapp = whatsapp;
          }
          const { data, error } = await supabase
            .from("listings")
            .update(update)
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id, status")
            .single();
          if (error) throw error;
          return { id: data.id, status: data.status as "active" | "paused" | "sold" | "removed" };
        },
      }),
      apiDelete({
        name: "deleteListing",
        input: z.object({ id: z.guid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const images = await supabase
            .from("listing_images")
            .select("path")
            .eq("listing_id", input.id);
          const { data, error } = await supabase
            .from("listings")
            .delete()
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id");
          if (error) throw error;
          if (data.length === 0) throw apiError(404, "Anúncio não encontrado");
          const own = (images.data ?? [])
            .map((image) => image.path)
            .filter((path) => path.startsWith(`${userId}/`));
          if (own.length > 0) await supabase.storage.from(LISTING_PHOTOS_BUCKET).remove(own);
          return { ok: true };
        },
      }),
    ),
  },
});