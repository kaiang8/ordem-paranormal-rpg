import scenery from "@/assets/observatory.asset.json";
import { createFileRoute } from "@tanstack/react-router";
import { CharactersPage } from "@/components/game/characters";
import { charactersQuery } from "@/lib/game.queries";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/_authenticated/personagens")({
  head: () =>
    metadata(
      "Seus agentes",
      "Seu arquivo privado de personagens de Ordem Paranormal.",
      scenery.url,
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(charactersQuery()),
  component: () => <CharactersPage />,
});
