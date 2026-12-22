import { DirectoryScreen } from "@/components/pv/DirectoryScreen";

export default function ProfissionaisScreen() {
  return (
    <DirectoryScreen
      name="services"
      icon="wrench"
      empty={{ title: "Nenhum profissional aqui ainda", body: "Quem presta serviço no bairro aparece nesta lista." }}
      pick={(data) =>
        data.services.map((s) => ({
          id: s.id,
          name: s.professionalName,
          group: s.profession,
          description: s.description,
          lines: [s.neighborhoodName].filter(Boolean),
          imageUrl: s.imageUrl,
          whatsappUrl: s.whatsappUrl,
          isDemo: s.isDemo,
        }))
      }
    />
  );
}