import { createFileRoute } from "@tanstack/react-router";
import { CampaignPage } from "@/components/game/campaigns";
import { campaignQuery, rollsQuery } from "@/lib/game.queries";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/_authenticated/campanhas_/$id")({
  head: () =>
    metadata(
      "Operação paranormal",
      "Agentes vinculados e registro protegido de rolagens da campanha.",
    ),
  loader: ({ context, params }) =>
    Promise.all([
      context.queryClient.ensureQueryData(campaignQuery(params.id)),
      context.queryClient.ensureQueryData(rollsQuery({ campaign_id: params.id })),
    ]),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <CampaignPage id={id} />;
}
