import { createFileRoute } from "@tanstack/react-router";
import { CampaignsPage } from "@/components/game/campaigns";
import { campaignsQuery } from "@/lib/game.queries";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/_authenticated/campanhas")({
  head: () =>
    metadata("Campanhas", "Reúna seus agentes em campanhas privadas de Ordem Paranormal."),
  loader: ({ context }) => context.queryClient.ensureQueryData(campaignsQuery()),
  component: CampaignsPage,
});
