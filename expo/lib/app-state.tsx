import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getMeta, type GetMetaOutput } from "@/lib/api.gen";

type Category = GetMetaOutput["categories"][number];
type Neighborhood = GetMetaOutput["neighborhoods"][number];

interface AppState {
  categories: Category[];
  neighborhoods: Neighborhood[];
  links: GetMetaOutput["links"] | null;
  /** The neighborhood the person browses; null means every neighborhood. */
  bairroId: string | null;
  bairro: Neighborhood | null;
  setBairro: (id: string | null) => void;
  metaState: "loading" | "ready" | "error";
  reloadMeta: () => void;
}

const KEY = "passavisao.bairro";
const ALL = "__all__";
const DEFAULT_BAIRRO = "Mãe Luiza";

const Context = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<GetMetaOutput | null>(null);
  const [metaState, setMetaState] = useState<AppState["metaState"]>("loading");
  const [stored, setStored] = useState<string | null | undefined>(undefined);

  const reloadMeta = useCallback(() => {
    setMetaState("loading");
    getMeta()
      .then((data) => {
        setMeta(data);
        setMetaState("ready");
      })
      .catch(() => setMetaState("error"));
  }, []);

  useEffect(() => {
    reloadMeta();
    AsyncStorage.getItem(KEY)
      .then((value) => setStored(value))
      .catch(() => setStored(null));
  }, [reloadMeta]);

  const setBairro = useCallback((id: string | null) => {
    const value = id ?? ALL;
    setStored(value);
    void AsyncStorage.setItem(KEY, value);
  }, []);

  const value = useMemo<AppState>(() => {
    const neighborhoods = meta?.neighborhoods ?? [];
    let bairro: Neighborhood | null = null;
    if (stored !== ALL) {
      bairro =
        neighborhoods.find((n) => n.id === stored) ??
        neighborhoods.find((n) => n.name === DEFAULT_BAIRRO) ??
        neighborhoods[0] ??
        null;
    }
    return {
      categories: meta?.categories ?? [],
      neighborhoods,
      links: meta?.links ?? null,
      bairroId: bairro?.id ?? null,
      bairro,
      setBairro,
      metaState,
      reloadMeta,
    };
  }, [meta, stored, setBairro, metaState, reloadMeta]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAppState(): AppState {
  const value = useContext(Context);
  if (!value) throw new Error("useAppState needs AppStateProvider");
  return value;
}