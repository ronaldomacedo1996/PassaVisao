export type ListingKind = "venda" | "troca" | "servico" | "gratis" | "divulgacao" | "__unknown__";

const brl = (cents: number) => {
  const value = cents / 100;
  const whole = Number.isInteger(value);
  const [int = "0", frac] = value.toFixed(whole ? 0 : 2).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return frac ? `R$ ${grouped},${frac}` : `R$ ${grouped}`;
};

/** What stands where the price goes on a card: the price, or what the listing is when it has none. */
export function priceLabel(kind: ListingKind, priceCents: number | null): string {
  if (kind === "gratis") return "Grátis";
  if (kind === "troca") return "Troca";
  if (priceCents === null) return kind === "servico" ? "A combinar" : "Consulte";
  if (priceCents === 0) return "Grátis";
  return brl(priceCents);
}

/** Reads what people type ("1.250,50", "R$ 30", "45") as cents; null when it is not a price. */
export function parsePrice(text: string): number | null {
  const cleaned = text.replace(/[^\d,.]/g, "");
  if (!cleaned) return null;
  const normalized = cleaned.includes(",") ? cleaned.replace(/\./g, "").replace(",", ".") : cleaned.replace(/\.(?=\d{3}(\D|$))/g, "");
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

export function timeAgo(iso: string, now: Date = new Date()): string {
  const minutes = Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "ontem";
  if (days < 30) return `há ${days} dias`;
  const months = Math.floor(days / 30);
  return months === 1 ? "há 1 mês" : `há ${months} meses`;
}

export const kindLabels: Record<ListingKind, string> = {
  venda: "À venda",
  troca: "Para troca",
  servico: "Serviço",
  gratis: "Gratuito",
  divulgacao: "Divulgação",
  __unknown__: "Outro",
};

export const conditionLabels: Record<string, string> = { novo: "Novo", seminovo: "Seminovo", usado: "Usado" };

export function formatDeadline(date: string | null): string | null {
  if (!date) return null;
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return null;
  return `${day}/${month}/${year}`;
}