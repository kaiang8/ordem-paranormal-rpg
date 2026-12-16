import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/game/auth";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/reset-password")({
  head: () =>
    metadata("Recuperar acesso", "Defina uma nova senha para seu arquivo de agentes no Limiar."),
  component: ResetPasswordPage,
});
