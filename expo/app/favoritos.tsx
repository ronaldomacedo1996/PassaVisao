import { ListingGridScreen } from "@/components/pv/ListingGridScreen";
import { listFavorites } from "@/lib/api.gen";

export default function FavoritosScreen() {
  return (
    <ListingGridScreen
      name="favorites"
      load={listFavorites}
      empty={{
        title: "Nenhum favorito ainda",
        body: "Toque em Favoritar em um anúncio para guardar aqui.",
        action: { label: "Ver anúncios", href: "/buscar" },
      }}
      signIn={{ title: "Guarde o que você gostou", body: "Entre na sua conta para ver seus favoritos." }}
    />
  );
}