import { createFileRoute } from "@tanstack/react-router";
import { NewAgentWizard } from "@/components/game/new-agent";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/_authenticated/personagens_/novo")({
  head: () =>
    metadata("Novo agente", "Crie um agente passo a passo: atributos, origem, classe e trilha."),
  component: NewAgentWizard,
});
