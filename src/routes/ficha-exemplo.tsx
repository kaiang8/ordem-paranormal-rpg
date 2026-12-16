import { createFileRoute } from "@tanstack/react-router";
import { ExampleSheet } from "@/components/game/sheet";
import { metadata } from "@/lib/game";
export const Route = createFileRoute("/ficha-exemplo")({
  head: () =>
    metadata(
      "Ficha de exemplo",
      "Uma ficha interativa de exemplo para explorar atributos, recursos e dados.",
    ),
  component: ExampleSheet,
});
