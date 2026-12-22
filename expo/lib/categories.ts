import type { SFSymbol } from "sf-symbols-typescript";

// One symbol per category slug; a slug the app does not know yet falls back to a tag.
const icons: Record<string, SFSymbol> = {
  eletronicos: "tv",
  celulares: "iphone",
  moda: "bag",
  moveis: "house",
  eletrodomesticos: "bolt",
  alimentos: "fork.knife",
  beleza: "scissors",
  "servicos-domesticos": "sparkles",
  construcao: "hammer",
  veiculos: "car",
  imoveis: "key",
  artesanato: "paintpalette",
  agricultura: "leaf",
  outros: "tag",
};

export function categoryIcon(slug: string): SFSymbol {
  return icons[slug] ?? "tag";
}

// Short names for the home strip, where the full name would wrap.
const short: Record<string, string> = {
  celulares: "Celulares",
  moda: "Moda",
  moveis: "Móveis",
  alimentos: "Alimentos",
  beleza: "Beleza",
  "servicos-domesticos": "Serviços",
  construcao: "Reformas",
  veiculos: "Veículos",
  agricultura: "Regionais",
  eletrodomesticos: "Eletro",
};

export function categoryShortName(slug: string, name: string): string {
  return short[slug] ?? name;
}