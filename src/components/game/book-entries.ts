import { classCatalog, classCatalogs } from "@/lib/catalog/classes";
import { paranormalPowers } from "@/lib/catalog/paranormal-powers";
import { origins } from "@/lib/catalog/origins";
import type { Sheet } from "@/lib/game";
import type { BookEntry } from "./book-catalog";

const power = (
  key: string,
  group: string,
  name: string,
  description: string,
  meta?: string,
  muted?: boolean,
): BookEntry => ({
  key,
  group,
  name,
  description,
  ...(meta ? { meta } : {}),
  ...(muted ? { muted } : {}),
  item: {
    kind: "habilidades",
    name,
    description: meta ? `${description}\n\n${meta}` : description,
    weight: 0,
  },
});

/** Poderes do livro para a aba Poderes: o que o NEX libera, poderes de classe, paranormais e de origem. */
export function powerEntries(sheet: Sheet, track: string): BookEntry[] {
  const own = classCatalog(sheet.className);
  const entries: BookEntry[] = [];
  if (own) {
    for (const ability of own.abilities)
      entries.push(
        power(
          `nex-${ability.nex}-${ability.name}`,
          `Habilidades de ${own.name} por NEX`,
          ability.name,
          ability.description,
          `NEX ${ability.nex}%`,
          ability.nex > sheet.nex,
        ),
      );
    const chosen = own.tracks.find((entry) => entry.name === track);
    for (const entry of chosen ? [chosen] : own.tracks)
      for (const ability of entry.abilities)
        entries.push(
          power(
            `track-${entry.name}-${ability.name}`,
            `Trilha: ${entry.name}`,
            ability.name,
            ability.description,
            `NEX ${ability.nex}% · ${entry.summary}`,
            ability.nex > sheet.nex,
          ),
        );
    for (const entry of own.powers)
      entries.push(
        power(
          `power-${own.name}-${entry.name}`,
          `Poderes de ${own.name}`,
          entry.name,
          entry.description,
          entry.prereq ? `Pré-requisito: ${entry.prereq}` : undefined,
        ),
      );
  }
  for (const entry of paranormalPowers)
    entries.push(
      power(
        `paranormal-${entry.name}`,
        `Poderes paranormais · ${entry.element}`,
        entry.name,
        entry.affinity ? `${entry.description} Afinidade: ${entry.affinity}` : entry.description,
        entry.prereq ? `Pré-requisito: ${entry.prereq}` : undefined,
      ),
    );
  for (const other of classCatalogs.filter((entry) => entry.name !== own?.name))
    for (const entry of other.powers.filter(
      (p) => !["Transcender", "Treinamento em Perícia"].includes(p.name),
    ))
      entries.push(
        power(
          `power-${other.name}-${entry.name}`,
          `Poderes de ${other.name} (Expansão de Conhecimento)`,
          entry.name,
          entry.description,
          entry.prereq ? `Pré-requisito: ${entry.prereq}` : undefined,
        ),
      );
  for (const origin of origins)
    entries.push(
      power(
        `origin-${origin.name}`,
        "Poderes de origem",
        origin.power,
        `Poder de origem (${origin.name}). ${origin.description}`,
      ),
    );
  return entries;
}
