import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/game/auth";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/auth")({
  head: () =>
    metadata(
      "Acesso ao arquivo",
      "Entre para guardar seus agentes e participar de campanhas privadas.",
    ),
  component: AuthPage,
});
