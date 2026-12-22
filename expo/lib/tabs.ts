import type { AndroidSymbol } from "expo-symbols";
import type { SFSymbol } from "sf-symbols-typescript";

import type { TabAction } from "@/components/tab-action-shared";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: string;
}

// One list for both tab layouts, so Quick view and the phones never drift apart.
export const tabs: AppTab[] = [
  { name: "index", title: "Bairro", sf: { default: "storefront", selected: "storefront.fill" }, md: "storefront", web: "storefront" },
  { name: "buscar", title: "Buscar", sf: { default: "magnifyingglass", selected: "magnifyingglass" }, md: "search", web: "search" },
  { name: "comunidade", title: "Comunidade", sf: { default: "person.3", selected: "person.3.fill" }, md: "groups", web: "groups" },
  { name: "conta", title: "Conta", sf: { default: "person.circle", selected: "person.circle.fill" }, md: "account_circle", web: "account_circle" },
];

export const tabAction: TabAction = { title: "Anunciar", sf: "plus", md: "add", web: "add", href: "/anunciar" };

export const accent = "#d01478";
export const accentTint = "#f8dcec";