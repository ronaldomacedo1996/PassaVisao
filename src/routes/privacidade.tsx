import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade — PassaVisão" },
      { name: "description", content: "Como o PassaVisão trata os dados de quem usa o aplicativo." },
      { property: "og:title", content: "Privacidade — PassaVisão" },
      { property: "og:description", content: "Como o PassaVisão trata os dados de quem usa o aplicativo." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

const sections = [
  {
    title: "O que guardamos",
    body: "Nome, e-mail, telefone, bairro e tipo de perfil informados no cadastro; os anúncios, fotos, favoritos e denúncias que você cria.",
  },
  {
    title: "O que fica público",
    body: "Seu nome de exibição, bairro e seus anúncios. O número de WhatsApp só aparece em um anúncio quando você autoriza. Seu telefone de cadastro e seu e-mail não são exibidos.",
  },
  {
    title: "Para que usamos",
    body: "Para mostrar anúncios e oportunidades do seu bairro, permitir o contato entre vizinhos e moderar conteúdos denunciados. Não vendemos seus dados.",
  },
  {
    title: "Como excluir",
    body: "No aplicativo, em Conta, toque em Excluir conta. Sua conta, seus anúncios, fotos e favoritos são apagados.",
  },
];

function Privacy() {
  return (
    <main className="bg-background min-h-screen px-6 py-12">
      <article className="mx-auto max-w-xl">
        <h1 className="text-foreground text-3xl font-bold">Privacidade no PassaVisão</h1>
        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-foreground text-xl font-semibold">{section.title}</h2>
            <p className="text-muted-foreground mt-2">{section.body}</p>
          </section>
        ))}
      </article>
    </main>
  );
}