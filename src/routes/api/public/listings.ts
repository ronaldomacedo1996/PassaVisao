import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import {
  ListingCard,
  ListingCondition,
  ListingKind,
  MAX_LISTINGS_PER_DAY,
  normalizeWhatsapp,
  priceForKind,
  searchTerm,
} from "@/lib/api-schemas/marketplace";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { signPhotoPaths } from "@/lib/listing-photos.server";
import { CARD_COLUMNS, toListingCard } from "@/lib/listings.server";

export const Route = createFileRoute("/api/public/listings")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listListings",
        public: true,
        input: z.object({
          q: z.string().max(80).optional(),
          categoryId: z.guid().optional(),
          neighborhoodId: z.guid().optional(),
          kind: ListingKind.optional(),
          condition: ListingCondition.optional(),
          maxPriceCents: z.number().int().min(0).optional(),
          featured: z.boolean().optional(),
          sort: z.enum(["recent", "popular", "price"]).optional(),
          limit: z.number().int().min(1).max(40).optional(),
          offset: z.number().int().min(0).optional(),
        }),
        output: z.object({ listings: z.array(ListingCard), hasMore: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const limit = input.limit ?? 20;
          const offset = input.offset ?? 0;
          let query = supabase.from("listings").select(CARD_COLUMNS).eq("status", "active");
          const term = searchTerm(input.q);
          if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
          if (input.categoryId) query = query.eq("category_id", input.categoryId);
          if (input.neighborhoodId) query = query.eq("neighborhood_id", input.neighborhoodId);
          if (input.kind) query = query.eq("kind", input.kind);
          if (input.condition) query = query.eq("condition", input.condition);
          if (input.maxPriceCents !== undefined)
            query = query.lte("price_cents", input.maxPriceCents);
          if (input.featured) query = query.eq("is_featured", true);
          if (input.sort === "popular") query = query.order("views_count", { ascending: false });
          else if (input.sort === "price")
            query = query.order("price_cents", { ascending: true, nullsFirst: false });
          else query = query.order("created_at", { ascending: false });
          const { data, error } = await query.order("id").range(offset, offset + limit);
          if (error) throw error;
          const page = data.slice(0, limit);
          const urls = await signPhotoPaths(page.map((row) => row.listing_images[0]?.path));
          return {
            listings: page.map((row) => toListingCard(row, urls)),
            hasMore: data.length > limit,
          };
        },
      }),
      apiPost({
        name: "createListing",
        input: z.object({
          kind: ListingKind,
          title: z.string().trim().min(3).max(100),
          description: z.string().trim().max(2000),
          priceCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
          categoryId: z.guid(),
          neighborhoodId: z.guid(),
          condition: ListingCondition.nullable().optional(),
          whatsapp: z.string().max(30).optional(),
          showWhatsapp: z.boolean(),
        }),
        output: z.object({ id: z.guid() }),
        handler: async ({ input, supabase, userId }) => {
          const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
          const recent = await supabase
            .from("listings")
            .select("id", { count: "exact", head: true })
            .eq("user_id", userId)
            .gte("created_at", since);
          if (recent.error) throw recent.error;
          if ((recent.count ?? 0) >= MAX_LISTINGS_PER_DAY) {
            throw apiError(429, "Limite de anúncios por dia atingido");
          }
          const whatsapp = input.showWhatsapp ? normalizeWhatsapp(input.whatsapp) : null;
          if (input.showWhatsapp && !whatsapp) throw apiError(400, "WhatsApp inválido");
          const profile = await supabase
            .from("profiles")
            .select("display_name")
            .eq("id", userId)
            .maybeSingle();
          if (profile.error) throw profile.error;
          const { data, error } = await supabase
            .from("listings")
            .insert({
              user_id: userId,
              kind: input.kind,
              title: input.title,
              description: input.description,
              price_cents: priceForKind(input.kind, input.priceCents),
              category_id: input.categoryId,
              neighborhood_id: input.neighborhoodId,
              condition:
                input.kind === "servico" || input.kind === "divulgacao"
                  ? null
                  : (input.condition ?? null),
              advertiser_name: profile.data?.display_name?.trim() || "Morador do bairro",
              contact_whatsapp: whatsapp,
            })
            .select("id")
            .single();
          if (error) throw error;
          return { id: data.id };
        },
      }),
    ),
  },
});