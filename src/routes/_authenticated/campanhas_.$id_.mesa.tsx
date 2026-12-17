import { createFileRoute } from "@tanstack/react-router";
import { MasterTablePage } from "@/components/game/master-table";
import { campaignQuery, itemUsesQuery, rollsQuery } from "@/lib/game.queries";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/_authenticated/campanhas_/$id_/mesa")({
  head: () => metadata("Mesa do mestre", "Controle dos agentes da campanha durante a sessão."),
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(campaignQuery(params.id)),
      context.queryClient.ensureQueryData(rollsQuery({ campaign_id: params.id })),
      context.queryClient.ensureQueryData(itemUsesQuery({ campaign_id: params.id })),
    ]),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <MasterTablePage id={id} />;
}
