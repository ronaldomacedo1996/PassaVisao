import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/meta")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMeta",
        public: true,
        output: z.object({
          links: z.object({ resetPassword: z.string(), privacy: z.string() }),
          categories: z.array(z.object({ id: z.guid(), slug: z.string(), name: z.string() })),
          neighborhoods: z.array(
            z.object({
              id: z.guid(),
              name: z.string(),
              region: z.string().nullable(),
              cityName: z.string(),
              stateCode: z.string(),
            }),
          ),
        }),
        handler: async ({ supabase, request }) => {
          const site = (process.env["LOVABLE_SITE_URL"] ?? new URL(request.url).origin).replace(
            /\/$/,
            "",
          );
          const [categories, neighborhoods] = await Promise.all([
            supabase.from("categories").select("id, slug, name, position").order("position"),
            supabase
              .from("neighborhoods")
              .select("id, name, region, cities(name, states(code))")
              .eq("is_active", true)
              .order("name"),
          ]);
          if (categories.error) throw categories.error;
          if (neighborhoods.error) throw neighborhoods.error;
          return {
            links: { resetPassword: `${site}/reset-password`, privacy: `${site}/privacidade` },
            categories: categories.data.map((c) => ({ id: c.id, slug: c.slug, name: c.name })),
            neighborhoods: neighborhoods.data.map((n) => ({
              id: n.id,
              name: n.name,
              region: n.region,
              cityName: n.cities?.name ?? "",
              stateCode: n.cities?.states?.code ?? "",
            })),
          };
        },
      }),
    ),
  },
});