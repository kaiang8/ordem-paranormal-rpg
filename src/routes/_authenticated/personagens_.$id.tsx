import { createFileRoute } from "@tanstack/react-router";
import { CharacterPage } from "@/components/game/sheet";
import { characterQuery, campaignsQuery } from "@/lib/game.queries";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/_authenticated/personagens_/$id")({
  head: () =>
    metadata("Ficha de agente", "Atributos, recursos, rituais e inventário do seu personagem."),
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(characterQuery(params.id)),
      context.queryClient.ensureQueryData(campaignsQuery()),
    ]),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <CharacterPage id={id} />;
}
