import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Nova senha — PassaVisão" },
      { name: "description", content: "Defina uma nova senha para sua conta no PassaVisão." },
      { property: "og:title", content: "Nova senha — PassaVisão" },
      { property: "og:description", content: "Defina uma nova senha para sua conta no PassaVisão." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setReady(true);
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setState("saving");
    const { error } = await supabase.auth.updateUser({ password });
    setState(error ? "error" : "done");
  }

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-foreground text-2xl font-bold">Nova senha</h1>
        {state === "done" ? (
          <p className="text-foreground mt-4">Senha alterada. Volte ao aplicativo PassaVisão e entre com a nova senha.</p>
        ) : !ready ? (
          <p className="text-muted-foreground mt-4">
            Abra esta página pelo link que enviamos ao seu e-mail para definir uma nova senha.
          </p>
        ) : (
          <form onSubmit={save} className="mt-6 space-y-4">
            <label className="text-foreground block text-sm font-medium" htmlFor="password">
              Digite a nova senha
            </label>
            <Input
              id="password"
              type="password"
              minLength={8}
              required
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {state === "error" ? (
              <p className="text-destructive text-sm">Não foi possível salvar. Peça um novo link e tente de novo.</p>
            ) : null}
            <Button type="submit" className="w-full" disabled={state === "saving"}>
              Salvar nova senha
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}