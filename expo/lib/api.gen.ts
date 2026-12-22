// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface AddFavoriteInput {
  listingId: string;
}
export interface AddFavoriteOutput {
  isFavorite: boolean;
}
export function addFavorite(input: AddFavoriteInput): Promise<AddFavoriteOutput> {
  const { listingId, ...rest } = input;
  return api.put<AddFavoriteOutput>(`/api/public/favorites/${encodeURIComponent(String(listingId))}`, rest);
}

export interface AddListingPhotoInput {
  id: string;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
}
export interface AddListingPhotoOutput {
  count: number;
}
export function addListingPhoto(input: AddListingPhotoInput): Promise<AddListingPhotoOutput> {
  const { id, ...rest } = input;
  return api.post<AddListingPhotoOutput>(`/api/public/listings/${encodeURIComponent(String(id))}/photos`, rest);
}

export interface CreateListingInput {
  kind: "venda" | "troca" | "servico" | "gratis" | "divulgacao";
  title: string;
  description: string;
  priceCents?: number | null;
  categoryId: string;
  neighborhoodId: string;
  condition?: ("novo" | "seminovo" | "usado") | null;
  whatsapp?: string;
  showWhatsapp: boolean;
}
export interface CreateListingOutput {
  id: string;
}
export function createListing(input: CreateListingInput): Promise<CreateListingOutput> {
  return api.post<CreateListingOutput>(`/api/public/listings`, input);
}

export interface DeleteListingInput {
  id: string;
}
export interface DeleteListingOutput {
  ok: boolean;
}
export function deleteListing(input: DeleteListingInput): Promise<DeleteListingOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteListingOutput>(`/api/public/listings/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteMyAccountOutput {
  ok: boolean;
}
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/profile`);
}

export interface GetCommunityInput {
  neighborhoodId?: string;
}
export interface GetCommunityOutput {
  businesses: {
    id: string;
    name: string;
    description: string;
    segment: string;
    address: string | null;
    neighborhoodName: string;
    openingHours: string | null;
    whatsappUrl: string | null;
    instagram: string | null;
    imageUrl: string | null;
    isFeatured: boolean;
    isDemo: boolean;
  }[];
  services: {
    id: string;
    professionalName: string;
    profession: string;
    description: string;
    neighborhoodName: string;
    whatsappUrl: string | null;
    imageUrl: string | null;
    isDemo: boolean;
  }[];
  opportunities: {
    id: string;
    kind:
      | "curso"
      | "capacitacao"
      | "emprego"
      | "evento"
      | "acao_comunitaria"
      | "programa_social"
      | "servico_publico"
      | "empreendedorismo"
      | "edital"
      | "outro"
      | "__unknown__";
    title: string;
    description: string;
    institution: string;
    locality: string;
    deadline: string | null;
    officialUrl: string | null;
    isOfficial: boolean;
    isDemo: boolean;
  }[];
}
export function getCommunity(input: GetCommunityInput = {}): Promise<GetCommunityOutput> {
  return api.get<GetCommunityOutput>(`/api/public/community` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"opportunities":{"items":{"props":{"kind":{"enum":["curso","capacitacao","emprego","evento","acao_comunitaria","programa_social","servico_publico","empreendedorismo","edital","outro"]}}}}}}) as GetCommunityOutput);
}

export interface GetListingInput {
  id: string;
}
export interface GetListingOutput {
  id: string;
  title: string;
  kind: "venda" | "troca" | "servico" | "gratis" | "divulgacao" | "__unknown__";
  priceCents: number | null;
  condition: ("novo" | "seminovo" | "usado" | "__unknown__") | null;
  categoryId: string;
  neighborhoodId: string;
  neighborhoodName: string;
  imageUrl: string | null;
  status: "active" | "paused" | "sold" | "removed" | "__unknown__";
  isDemo: boolean;
  viewsCount: number;
  createdAt: string;
  description: string;
  categoryName: string;
  imageUrls: string[];
  advertiserName: string;
  whatsappUrl: string | null;
  hasWhatsapp: boolean;
  isFavorite: boolean;
  isOwner: boolean;
}
export function getListing(input: GetListingInput): Promise<GetListingOutput> {
  const { id, ...rest } = input;
  return api.get<GetListingOutput>(`/api/public/listings/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"kind":{"enum":["venda","troca","servico","gratis","divulgacao"]},"condition":{"anyOf":{"string":{"enum":["novo","seminovo","usado"]}}},"status":{"enum":["active","paused","sold","removed"]}}}) as GetListingOutput);
}

export interface GetMetaOutput {
  links: {
    resetPassword: string;
    privacy: string;
  };
  categories: {
    id: string;
    slug: string;
    name: string;
  }[];
  neighborhoods: {
    id: string;
    name: string;
    region: string | null;
    cityName: string;
    stateCode: string;
  }[];
}
export function getMeta(): Promise<GetMetaOutput> {
  return api.get<GetMetaOutput>(`/api/public/meta`);
}

export interface GetMyProfileOutput {
  id: string;
  displayName: string;
  accountType: "morador" | "comerciante" | "__unknown__";
  neighborhoodId: string | null;
  phone: string | null;
  isAdmin: boolean;
}
export function getMyProfile(): Promise<GetMyProfileOutput> {
  return api.get<GetMyProfileOutput>(`/api/public/profile`).then((data) => _knownEnums(data, {"props":{"accountType":{"enum":["morador","comerciante"]}}}) as GetMyProfileOutput);
}

export interface ListFavoritesOutput {
  listings: {
    id: string;
    title: string;
    kind: "venda" | "troca" | "servico" | "gratis" | "divulgacao" | "__unknown__";
    priceCents: number | null;
    condition: ("novo" | "seminovo" | "usado" | "__unknown__") | null;
    categoryId: string;
    neighborhoodId: string;
    neighborhoodName: string;
    imageUrl: string | null;
    status: "active" | "paused" | "sold" | "removed" | "__unknown__";
    isDemo: boolean;
    viewsCount: number;
    createdAt: string;
  }[];
}
export function listFavorites(): Promise<ListFavoritesOutput> {
  return api.get<ListFavoritesOutput>(`/api/public/favorites`).then((data) => _knownEnums(data, {"props":{"listings":{"items":{"props":{"kind":{"enum":["venda","troca","servico","gratis","divulgacao"]},"condition":{"anyOf":{"string":{"enum":["novo","seminovo","usado"]}}},"status":{"enum":["active","paused","sold","removed"]}}}}}}) as ListFavoritesOutput);
}

export interface ListListingsInput {
  q?: string;
  categoryId?: string;
  neighborhoodId?: string;
  kind?: "venda" | "troca" | "servico" | "gratis" | "divulgacao";
  condition?: "novo" | "seminovo" | "usado";
  maxPriceCents?: number;
  featured?: boolean;
  sort?: "recent" | "popular" | "price";
  limit?: number;
  offset?: number;
}
export interface ListListingsOutput {
  listings: {
    id: string;
    title: string;
    kind: "venda" | "troca" | "servico" | "gratis" | "divulgacao" | "__unknown__";
    priceCents: number | null;
    condition: ("novo" | "seminovo" | "usado" | "__unknown__") | null;
    categoryId: string;
    neighborhoodId: string;
    neighborhoodName: string;
    imageUrl: string | null;
    status: "active" | "paused" | "sold" | "removed" | "__unknown__";
    isDemo: boolean;
    viewsCount: number;
    createdAt: string;
  }[];
  hasMore: boolean;
}
export function listListings(input: ListListingsInput = {}): Promise<ListListingsOutput> {
  return api.get<ListListingsOutput>(`/api/public/listings` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"listings":{"items":{"props":{"kind":{"enum":["venda","troca","servico","gratis","divulgacao"]},"condition":{"anyOf":{"string":{"enum":["novo","seminovo","usado"]}}},"status":{"enum":["active","paused","sold","removed"]}}}}}}) as ListListingsOutput);
}

export interface ListMyListingsOutput {
  listings: {
    id: string;
    title: string;
    kind: "venda" | "troca" | "servico" | "gratis" | "divulgacao" | "__unknown__";
    priceCents: number | null;
    condition: ("novo" | "seminovo" | "usado" | "__unknown__") | null;
    categoryId: string;
    neighborhoodId: string;
    neighborhoodName: string;
    imageUrl: string | null;
    status: "active" | "paused" | "sold" | "removed" | "__unknown__";
    isDemo: boolean;
    viewsCount: number;
    createdAt: string;
  }[];
}
export function listMyListings(): Promise<ListMyListingsOutput> {
  return api.get<ListMyListingsOutput>(`/api/public/my-listings`).then((data) => _knownEnums(data, {"props":{"listings":{"items":{"props":{"kind":{"enum":["venda","troca","servico","gratis","divulgacao"]},"condition":{"anyOf":{"string":{"enum":["novo","seminovo","usado"]}}},"status":{"enum":["active","paused","sold","removed"]}}}}}}) as ListMyListingsOutput);
}

export interface RemoveFavoriteInput {
  listingId: string;
}
export interface RemoveFavoriteOutput {
  isFavorite: boolean;
}
export function removeFavorite(input: RemoveFavoriteInput): Promise<RemoveFavoriteOutput> {
  const { listingId, ...rest } = input;
  return api.delete<RemoveFavoriteOutput>(`/api/public/favorites/${encodeURIComponent(String(listingId))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface ReportListingInput {
  listingId: string;
  reason: "golpe" | "spam" | "conteudo_inadequado" | "produto_proibido" | "outro";
  details?: string;
}
export interface ReportListingOutput {
  ok: boolean;
}
export function reportListing(input: ReportListingInput): Promise<ReportListingOutput> {
  return api.post<ReportListingOutput>(`/api/public/reports`, input);
}

export interface UpdateListingInput {
  id: string;
  kind?: "venda" | "troca" | "servico" | "gratis" | "divulgacao";
  title?: string;
  description?: string;
  priceCents?: number | null;
  categoryId?: string;
  neighborhoodId?: string;
  condition?: ("novo" | "seminovo" | "usado") | null;
  whatsapp?: string;
  showWhatsapp?: boolean;
  status?: "active" | "paused" | "sold";
}
export interface UpdateListingOutput {
  id: string;
  status: "active" | "paused" | "sold" | "removed" | "__unknown__";
}
export function updateListing(input: UpdateListingInput): Promise<UpdateListingOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateListingOutput>(`/api/public/listings/${encodeURIComponent(String(id))}`, rest).then((data) => _knownEnums(data, {"props":{"status":{"enum":["active","paused","sold","removed"]}}}) as UpdateListingOutput);
}

export interface UpdateMyProfileInput {
  displayName?: string;
  accountType?: "morador" | "comerciante";
  neighborhoodId?: string | null;
  phone?: string | null;
}
export interface UpdateMyProfileOutput {
  id: string;
  displayName: string;
  accountType: "morador" | "comerciante" | "__unknown__";
  neighborhoodId: string | null;
  phone: string | null;
  isAdmin: boolean;
}
export function updateMyProfile(input: UpdateMyProfileInput = {}): Promise<UpdateMyProfileOutput> {
  return api.patch<UpdateMyProfileOutput>(`/api/public/profile`, input).then((data) => _knownEnums(data, {"props":{"accountType":{"enum":["morador","comerciante"]}}}) as UpdateMyProfileOutput);
}