import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Business, Opportunity, ServiceProfile, whatsappLink } from "@/lib/api-schemas/marketplace";
import { apiGet, apiHandlers } from "@/lib/api-route";
import { signPhotoPaths } from "@/lib/listing-photos.server";

const GREETING = "Olá! Encontrei seu contato no PassaVisão.";

export const Route = createFileRoute("/api/public/community")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCommunity",
        public: true,
        input: z.object({ neighborhoodId: z.guid().optional() }),
        output: z.object({
          businesses: z.array(Business),
          services: z.array(ServiceProfile),
          opportunities: z.array(Opportunity),
        }),
        handler: async ({ input, supabase }) => {
          let businessQuery = supabase
            .from("businesses")
            .select(
              "id, name, description, segment, address, opening_hours, whatsapp, instagram, image_path, is_featured, is_demo, neighborhood_id, neighborhoods(name)",
            )
            .order("is_featured", { ascending: false })
            .order("created_at", { ascending: false })
            .limit(60);
          // The services table is not readable by callers; this handler publishes only the directory fields below.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          let serviceQuery = supabaseAdmin
            .from("services")
            .select(
              "id, professional_name, profession, description, whatsapp, image_path, is_demo, neighborhood_id, neighborhoods(name)",
            )
            .order("created_at", { ascending: false })
            .limit(60);
          let opportunityQuery = supabase
            .from("opportunities")
            .select(
              "id, kind, title, description, institution, locality, deadline, official_url, is_official, is_demo, neighborhood_id",
            )
            .order("deadline", { ascending: true, nullsFirst: false })
            .limit(60);
          if (input.neighborhoodId) {
            businessQuery = businessQuery.eq("neighborhood_id", input.neighborhoodId);
            serviceQuery = serviceQuery.eq("neighborhood_id", input.neighborhoodId);
            opportunityQuery = opportunityQuery.or(
              `neighborhood_id.eq.${input.neighborhoodId},neighborhood_id.is.null`,
            );
          }
          const [businesses, services, opportunities] = await Promise.all([
            businessQuery,
            serviceQuery,
            opportunityQuery,
          ]);
          if (businesses.error) throw businesses.error;
          if (services.error) throw services.error;
          if (opportunities.error) throw opportunities.error;
          const urls = await signPhotoPaths([
            ...businesses.data.map((row) => row.image_path),
            ...services.data.map((row) => row.image_path),
          ]);
          return {
            businesses: businesses.data.map((row) => ({
              id: row.id,
              name: row.name,
              description: row.description,
              segment: row.segment,
              address: row.address,
              neighborhoodName: row.neighborhoods?.name ?? "",
              openingHours: row.opening_hours,
              whatsappUrl: whatsappLink(row.whatsapp, GREETING),
              instagram: row.instagram,
              imageUrl: row.image_path ? (urls.get(row.image_path) ?? null) : null,
              isFeatured: row.is_featured,
              isDemo: row.is_demo,
            })),
            services: services.data.map((row) => ({
              id: row.id,
              professionalName: row.professional_name,
              profession: row.profession,
              description: row.description,
              neighborhoodName: row.neighborhoods?.name ?? "",
              whatsappUrl: whatsappLink(row.whatsapp, GREETING),
              imageUrl: row.image_path ? (urls.get(row.image_path) ?? null) : null,
              isDemo: row.is_demo,
            })),
            opportunities: opportunities.data.map((row) => ({
              id: row.id,
              kind: row.kind as z.input<typeof Opportunity>["kind"],
              title: row.title,
              description: row.description,
              institution: row.institution,
              locality: row.locality,
              deadline: row.deadline,
              officialUrl: row.official_url,
              isOfficial: row.is_official,
              isDemo: row.is_demo,
            })),
          };
        },
      }),
    ),
  },
});