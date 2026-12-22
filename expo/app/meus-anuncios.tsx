import { ListingGridScreen } from "@/components/pv/ListingGridScreen";
import { listMyListings } from "@/lib/api.gen";

export default function MeusAnunciosScreen() {
  return (
    <ListingGridScreen
      name="mine"
      load={listMyListings}
      empty={{
        title: "Você ainda não anunciou",
        body: "Seus anúncios aparecem aqui para editar, pausar ou marcar como vendido.",
        action: { label: "Anunciar grátis", href: "/anunciar" },
      }}
      signIn={{ title: "Seus anúncios ficam aqui", body: "Entre na sua conta para ver e gerenciar o que você publicou." }}
    />
  );
}