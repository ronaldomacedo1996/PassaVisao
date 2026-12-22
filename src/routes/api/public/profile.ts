import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { AccountType, Profile } from "@/lib/api-schemas/marketplace";
import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";

type Client = Parameters<Parameters<typeof apiGet>[0]["handler"]>[0]["supabase"];

async function readProfile(supabase: Client, userId: string): Promise<z.input<typeof Profile>> {
  const [profile, contact, admin] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, display_name, account_type, neighborhood_id")
      .eq("id", userId)
      .maybeSingle(),
    supabase.from("profile_private").select("phone").eq("user_id", userId).maybeSingle(),
    supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
  ]);
  if (profile.error) throw profile.error;
  if (!profile.data) throw apiError(404, "Perfil não encontrado");
  return {
    id: profile.data.id,
    displayName: profile.data.display_name,
    accountType: profile.data.account_type as z.input<typeof AccountType>,
    neighborhoodId: profile.data.neighborhood_id,
    phone: contact.data?.phone ?? null,
    isAdmin: admin.data === true,
  };
}

export const Route = createFileRoute("/api/public/profile")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyProfile",
        output: Profile,
        handler: async ({ supabase, userId }) => readProfile(supabase, userId),
      }),
      apiPatch({
        name: "updateMyProfile",
        input: z.object({
          displayName: z.string().trim().min(2).max(80).optional(),
          accountType: AccountType.optional(),
          neighborhoodId: z.guid().nullable().optional(),
          phone: z.string().trim().max(30).nullable().optional(),
        }),
        output: Profile,
        handler: async ({ input, supabase, userId }) => {
          const update: {
            display_name?: string;
            account_type?: string;
            neighborhood_id?: string | null;
          } = {};
          if (input.displayName !== undefined) update.display_name = input.displayName;
          if (input.accountType !== undefined) update.account_type = input.accountType;
          if (input.neighborhoodId !== undefined) update.neighborhood_id = input.neighborhoodId;
          if (Object.keys(update).length > 0) {
            const { error } = await supabase.from("profiles").update(update).eq("id", userId);
            if (error) throw error;
          }
          if (input.phone !== undefined) {
            const { error } = await supabase
              .from("profile_private")
              .upsert({ user_id: userId, phone: input.phone || null }, { onConflict: "user_id" });
            if (error) throw error;
          }
          return readProfile(supabase, userId);
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ userId }) => {
          // Privileged step: removing the sign-in itself, scoped to the verified caller.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});