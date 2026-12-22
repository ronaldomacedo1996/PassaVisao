import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PassaVisão — O comércio do seu bairro na sua mão" },
      {
        name: "description",
        content:
          "PassaVisão é o aplicativo de anúncios, comércio local e oportunidades do seu bairro, começando por Mãe Luiza, Natal/RN.",
      },
      { property: "og:title", content: "PassaVisão — O comércio do seu bairro na sua mão" },
      {
        property: "og:description",
        content: "Encontre, anuncie e fortaleça o comércio do seu bairro pelo aplicativo PassaVisão.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-6">
      <div className="max-w-md text-center">
        <h1 className="text-foreground text-3xl font-bold">PassaVisão</h1>
        <p className="text-muted-foreground mt-3 text-base">O comércio do seu bairro na sua mão!</p>
        <p className="text-foreground mt-6 text-base">
          Se você acabou de confirmar seu e-mail, está tudo certo: volte ao aplicativo e entre com seu e-mail e senha.
        </p>
      </div>
    </main>
  );
}