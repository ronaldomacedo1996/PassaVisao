import { supabaseAdmin } from "@/integrations/supabase/client.server";

const BUCKET = "listing-photos";
const WEEK = 60 * 60 * 24 * 7;

/**
 * Signs storage paths for a week; a path that cannot be signed is left out of the map.
 * The bucket is not readable by callers, so signing is privileged: pass only paths taken from rows
 * the caller was allowed to read.
 */
export async function signPhotoPaths(
  paths: (string | null | undefined)[],
): Promise<Map<string, string>> {
  const unique = [
    ...new Set(paths.filter((p): p is string => typeof p === "string" && p.length > 0)),
  ];
  const signed = new Map<string, string>();
  if (unique.length === 0) return signed;
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(unique, WEEK);
  if (error || !data) return signed;
  for (const item of data) {
    if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
  }
  return signed;
}

export const LISTING_PHOTOS_BUCKET = BUCKET;