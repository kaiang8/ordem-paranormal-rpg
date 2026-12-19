import { classCatalog, classCatalogs, generalPowers } from "@/lib/catalog/classes";
import { paranormalPowers } from "@/lib/catalog/paranormal-powers";
import { origins } from "@/lib/catalog/origins";
import { ritualCatalog } from "@/lib/catalog/rituals";
import { categoryLabels, type Item, type OnUse, type Sheet } from "@/lib/game";
import {
  ammoCatalog,
  gearCatalog,
  protectionCatalog,
  weaponCatalog,
  modificationNotes,
  type CatalogItem,
} from "@/lib/catalog/equipment";
import { homebrewEquipment, homebrewModifications } from "@/lib/catalog/equipment-homebrew";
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
    source: powerSource(group),
    name,
    description: meta ? `${description}\n\n${meta}` : description,
    weight: 0,
  },
});

/** Origem do poder para os filtros da aba Poderes. */
function powerSource(group: string) {
  if (group.startsWith("Trilha")) return "trilha";
  if (group.startsWith("Poderes paranormais")) return "paranormal";
  if (group.startsWith("Poderes de origem")) return "origem";
  if (group.startsWith("Poderes gerais")) return "geral";
  return "classe";
}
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
            `NEX ${ability.nex}%${entry.status ? ` · trilha ${entry.status}` : ""}`,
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
          entry.status ? `Homebrew: ${entry.status}` : undefined,
        ),
      );
  }
  for (const entry of generalPowers)
    entries.push(
      power(
        `general-${entry.name}`,
        "Poderes gerais (qualquer classe)",
        entry.name,
        entry.description,
        entry.status ? `Homebrew: ${entry.status}` : undefined,
      ),
    );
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

const onUseOf = (
  resource: OnUse["resource"],
  amount: string,
  extra: Partial<OnUse> = {},
): OnUse => ({
  resource,
  amount,
  temporary: false,
  effects: [],
  duration: "",
  ...extra,
});
/** O que os consumíveis do catálogo fazem no botão Usar (resumo das regras do item). */
const consumableUse: Record<string, OnUse> = {
  cicatrizante: onUseOf("life", "2d8+2"),
  "alimento energetico": onUseOf("effort", "1d4"),
  "anti inflamatorio": onUseOf("life", "1d8+2", { temporary: true }),
  calmante: onUseOf("sanity", "1d8+2"),
  estimulante: onUseOf("effort", "2d6+4", {
    temporary: true,
    effects: [{ type: "pericia", target: "Reflexos", value: 2 }],
    duration: "1d4 rodadas",
  }),
  broncodilatador: onUseOf("", "", {
    effects: [{ type: "pericia", target: "Fortitude", value: 5 }],
    duration: "até o fim do dia (contra asfixiado/fatigado)",
  }),
  coagulante: onUseOf("", "", {
    effects: [{ type: "pericia", target: "Fortitude", value: 5 }],
    duration: "até o fim do dia (para se estabilizar do sangramento)",
  }),
};
/** Completa seção do inventário e efeito "ao usar" dos itens do catálogo. */
function withUse(entry: CatalogItem): Partial<Item> & { kind: Item["kind"] } {
  const it = entry.item;
  const onUse = consumableUse[plainName(entry.name)];
  const ammo = /muni[cç]/i.test(entry.group);
  return {
    ...it,
    ...(ammo && it.kind === "inventario" ? { section: "municao" as const } : {}),
    ...(onUse ? { onUse, itemType: "consumable" as const, quantity: it.quantity ?? 1 } : {}),
  };
}
function itemEntry(entry: CatalogItem): BookEntry {
  const it = withUse(entry);
  const meta = [
    `Cat. ${categoryLabels[it.category ?? 0]}`,
    it.expression ? `Dano ${it.expression}${it.damageType ? ` ${it.damageType}` : ""}` : "",
    it.kind === "combate" && it.threat !== undefined
      ? `Crítico ${it.threat}${it.threat < 20 ? "–20" : ""}/x${it.multiplier ?? 2}`
      : "",
    it.range && it.range !== "Corpo a corpo" ? it.range : "",
    it.defenseBonus ? `Defesa +${it.defenseBonus}` : "",
    `${it.weight ?? 0} espaço${(it.weight ?? 0) === 1 ? "" : "s"}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return {
    key: `${entry.group}-${entry.name}`,
    group: entry.group,
    name: entry.name,
    meta,
    description: entry.description,
    item: it,
  };
}
/** Armas para a aba Combate; o resto do equipamento para o Inventário. */
const plainName = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/-/g, " ");
/**
 * Armas para a aba Combate; o resto do equipamento para o Inventário. O homebrew vem primeiro e
 * substitui o item do livro com o mesmo nome.
 */
export function equipmentEntries(tab: "combate" | "inventario"): BookEntry[] {
  const homebrew = homebrewEquipment.filter((entry) =>
    tab === "combate" ? entry.item.kind === "combate" : entry.item.kind !== "combate",
  );
  const replaced = new Set(homebrew.map((entry) => plainName(entry.name)));
  const book = (
    tab === "combate" ? weaponCatalog : [...protectionCatalog, ...ammoCatalog, ...gearCatalog]
  )
    .filter((entry) => !replaced.has(plainName(entry.name)))
    .map((entry) => ({ ...entry, group: `Livro · ${entry.group.toLowerCase()}` }));
  const mods: BookEntry[] = Object.entries(homebrewModifications)
    .filter(([key]) =>
      tab === "combate"
        ? key.startsWith("Arma") || key.startsWith("Munição")
        : !key.startsWith("Arma"),
    )
    .map(([key, text]) => ({
      key: `mod-${key}`,
      group: "Modificações do homebrew (consulta)",
      name: key,
      description: text,
      readOnly: true,
      item: { kind: tab },
    }));
  const bookMods: BookEntry[] = modificationNotes.map((text, index) => ({
    key: `bookmod-${index}`,
    group: "Modificações do livro (consulta)",
    name: text.split(":")[0] ?? "Modificações",
    description: text,
    readOnly: true,
    item: { kind: tab },
  }));
  return [...[...homebrew, ...book].map(itemEntry), ...mods, ...bookMods];
}
/** Rituais do livro, agrupados por círculo; os acima do círculo que o NEX permite ficam esmaecidos. */
const ritualElements = ["Sangue", "Morte", "Conhecimento", "Energia", "Medo"];
export function ritualEntries(sheet: Sheet): BookEntry[] {
  const maxCircle = sheet.nex >= 85 ? 4 : sheet.nex >= 55 ? 3 : sheet.nex >= 25 ? 2 : 1;
  const sorted = [...ritualCatalog].sort(
    (a, b) => a.circle - b.circle || a.name.localeCompare(b.name, "pt-BR"),
  );
  return sorted.map((ritual) => ({
    key: `ritual-${ritual.name}`,
    group: `${ritual.circle}º círculo`,
    name: ritual.name,
    meta: [
      ritual.element,
      `${ritual.cost} PE`,
      ritual.execution,
      ritual.range,
      ritual.discentCost ? `Discente +${ritual.discentCost}` : "",
      ritual.trueCost ? `Verdadeiro +${ritual.trueCost}` : "",
    ]
      .filter(Boolean)
      .join(" · "),
    description: ritual.description,
    muted: ritual.circle > maxCircle,
    tags: ritualElements.filter((element) => ritual.element.includes(element)),
    item: {
      kind: "rituais",
      name: ritual.name,
      circle: ritual.circle,
      element: ritual.element,
      cost: ritual.cost,
      execution: ritual.execution,
      range: ritual.range,
      target: ritual.target,
      duration: ritual.duration,
      resistance: ritual.resistance,
      expression: ritual.expression,
      description: ritual.description,
      discentCost: ritual.discentCost,
      discentText: ritual.discentText,
      trueCost: ritual.trueCost,
      trueText: ritual.trueText,
      weight: 0,
    },
  }));
}
