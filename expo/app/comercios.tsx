import { DirectoryScreen } from "@/components/pv/DirectoryScreen";

export default function ComerciosScreen() {
  return (
    <DirectoryScreen
      name="businesses"
      icon="storefront"
      empty={{ title: "Nenhum comércio aqui ainda", body: "Os negócios do bairro aparecem nesta vitrine." }}
      pick={(data) =>
        data.businesses.map((b) => ({
          id: b.id,
          name: b.name,
          group: b.segment,
          description: b.description,
          lines: [
            [b.address, b.neighborhoodName].filter(Boolean).join(" · "),
            b.openingHours ?? "",
            b.instagram ? `Instagram: ${b.instagram}` : "",
          ].filter(Boolean),
          imageUrl: b.imageUrl,
          whatsappUrl: b.whatsappUrl,
          isDemo: b.isDemo,
        }))
      }
    />
  );
}