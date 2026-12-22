import { z } from "zod/v4";

export const ListingKind = z.enum(["venda", "troca", "servico", "gratis", "divulgacao"]);
export const ListingCondition = z.enum(["novo", "seminovo", "usado"]);
export const ListingStatus = z.enum(["active", "paused", "sold", "removed"]);
export const AccountType = z.enum(["morador", "comerciante"]);
export const ReportReason = z.enum(["golpe", "spam", "conteudo_inadequado", "produto_proibido", "outro"]);

const Timestamp = z.iso.datetime({ offset: true });

export const ListingCard = z.object({
  id: z.guid(),
  title: z.string(),
  kind: ListingKind,
  priceCents: z.number().int().nullable(),
  condition: ListingCondition.nullable(),
  categoryId: z.guid(),
  neighborhoodId: z.guid(),
  neighborhoodName: z.string(),
  imageUrl: z.string().nullable(),
  status: ListingStatus,
  isDemo: z.boolean(),
  viewsCount: z.number().int(),
  createdAt: Timestamp,
});

export const ListingDetail = ListingCard.extend({
  description: z.string(),
  categoryName: z.string(),
  imageUrls: z.array(z.string()),
  advertiserName: z.string(),
  whatsappUrl: z.string().nullable(),
  hasWhatsapp: z.boolean(),
  isFavorite: z.boolean(),
  isOwner: z.boolean(),
});

export const Business = z.object({
  id: z.guid(),
  name: z.string(),
  description: z.string(),
  segment: z.string(),
  address: z.string().nullable(),
  neighborhoodName: z.string(),
  openingHours: z.string().nullable(),
  whatsappUrl: z.string().nullable(),
  instagram: z.string().nullable(),
  imageUrl: z.string().nullable(),
  isFeatured: z.boolean(),
  isDemo: z.boolean(),
});

export const ServiceProfile = z.object({
  id: z.guid(),
  professionalName: z.string(),
  profession: z.string(),
  description: z.string(),
  neighborhoodName: z.string(),
  whatsappUrl: z.string().nullable(),
  imageUrl: z.string().nullable(),
  isDemo: z.boolean(),
});

export const Opportunity = z.object({
  id: z.guid(),
  kind: z.enum([
    "curso",
    "capacitacao",
    "emprego",
    "evento",
    "acao_comunitaria",
    "programa_social",
    "servico_publico",
    "empreendedorismo",
    "edital",
    "outro",
  ]),
  title: z.string(),
  description: z.string(),
  institution: z.string(),
  locality: z.string(),
  deadline: z.string().nullable(),
  officialUrl: z.string().nullable(),
  isOfficial: z.boolean(),
  isDemo: z.boolean(),
});

export const Profile = z.object({
  id: z.guid(),
  displayName: z.string(),
  accountType: AccountType,
  neighborhoodId: z.guid().nullable(),
  phone: z.string().nullable(),
  isAdmin: z.boolean(),
});

/** Keeps only digits and adds Brazil's country code to a local number; null when it cannot be a phone. */
export function normalizeWhatsapp(raw: string | null | undefined): string | null {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) return `55${digits}`;
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith("55")) return digits;
  return null;
}

export function whatsappLink(number: string | null, message: string): string | null {
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Free and exchange listings carry no price; a service or ad may leave it open. */
export function priceForKind(kind: z.infer<typeof ListingKind>, priceCents: number | null | undefined): number | null {
  if (kind === "gratis") return 0;
  if (kind === "troca") return null;
  return priceCents ?? null;
}

/** Strips the characters that carry meaning in a PostgREST `or` filter. */
export function searchTerm(raw: string | undefined): string | null {
  const term = (raw ?? "").replace(/[%,()*\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  return term.length >= 2 ? term : null;
}

export const MAX_LISTINGS_PER_DAY = 10;
export const MAX_PHOTOS_PER_LISTING = 4;