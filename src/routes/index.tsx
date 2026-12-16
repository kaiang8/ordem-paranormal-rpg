import scenery from "@/assets/observatory.asset.json";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { CharactersPage } from "@/components/game/characters";
import { useSession } from "@/components/game/session";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/")({
  head: () =>
    metadata(
      "Arquivo de agentes",
      "Crie e preserve suas fichas de Ordem Paranormal. Personagens privados, conteúdo próprio e campanhas opcionais.",
      scenery.url,
    ),
  component: Index,
});
function Index() {
  const { user, ready, recovery } = useSession();
  const navigate = useNavigate();
  useEffect(() => {
    if (ready && user)
      void navigate({ to: recovery ? "/reset-password" : "/personagens", replace: true });
  }, [ready, user, recovery, navigate]);
  return <CharactersPage preview />;
}
