import { z } from "zod";
export const attributes = ["AGI", "FOR", "INT", "PRE", "VIG"] as const;
export const attributeNames = {
  AGI: "Agilidade",
  FOR: "Força",
  INT: "Intelecto",
  PRE: "Presença",
  VIG: "Vigor",
};
const integer = z.number().int();
export const attachmentSchema = z.object({
  path: z.string().min(1).max(500),
  name: z.string().max(200),
  type: z.enum(["image", "pdf"]),
});
export type Attachment = z.infer<typeof attachmentSchema>;
const itemFields = z.object({
  id: z.string(),
  name: z.string().min(1).max(120),
  kind: z.enum(["combate", "habilidades", "rituais", "inventario"]),
  itemType: z.enum(["equipment", "consumable", "common", "document"]).optional(),
  equipped: z.boolean().default(false),
  expression: z.string().max(100),
  description: z.string().max(10000),
  critical: z.string().max(100),
  testAttribute: z.enum(attributes).default("AGI"),
  testBonus: integer.min(-99).max(99).default(0),
  defenseBonus: integer.min(-99).max(99).default(0),
  cost: integer.min(0).max(999),
  sanityCost: integer.min(0).max(999).default(0),
  lifeCost: integer.min(0).max(999).default(0),
  quantity: z.number().min(0).max(999),
  weight: z.number().min(0).max(999),
  image: z.string().max(500).default(""),
  /** Documentos e pistas: imagens e PDFs anexados. */
  attachments: z.array(attachmentSchema).max(10).default([]),
  /** Secreto: colegas de campanha não veem este item na ficha compartilhada. */
  secret: z.boolean().default(false),
  /** Preenchido quando o item foi recebido (mestre ou colega) e ainda não foi visto. */
  newFrom: z.string().max(120).default(""),
});
export const itemSchema = itemFields.transform((item) => {
  const itemType = item.itemType ?? (item.kind === "combate" ? "equipment" : "common");
  const equippable =
    itemType === "equipment" && (item.kind === "combate" || item.kind === "inventario");
  return { ...item, itemType, equipped: equippable ? item.equipped : false };
});
export const skillSchema = z.object({
  name: z.string(),
  attribute: z.enum(attributes),
  training: integer.min(0).max(99),
  bonus: integer.min(-99).max(99),
});
const attributeBlock = z.object({
  AGI: integer.min(0).max(10),
  FOR: integer.min(0).max(10),
  INT: integer.min(0).max(10),
  PRE: integer.min(0).max(10),
  VIG: integer.min(0).max(10),
});
const temporaryAttributeBlock = z.object({
  AGI: integer.min(-10).max(10),
  FOR: integer.min(-10).max(10),
  INT: integer.min(-10).max(10),
  PRE: integer.min(-10).max(10),
  VIG: integer.min(-10).max(10),
});
export const sheetSchema = z.object({
  player: z.string().max(120),
  origin: z.string().max(120),
  className: z.string().max(120),
  track: z.string().max(120),
  nex: integer.min(0).max(100),
  defense: integer.min(0).max(999),
  autoDefense: z.boolean().default(true),
  defenseBonus: integer.min(-99).max(999).default(0),
  /** Bônus de poderes e regras da casa. */
  carryBonus: integer.min(-99).max(999).default(0),
  effortLimitBonus: integer.min(-99).max(99).default(0),
  movement: z.number().min(0).max(999),
  portrait: z.string().max(500),
  notes: z.string().max(30000),
  autoResources: z.boolean().default(false),
  attributes: attributeBlock,
  temporaryAttributes: temporaryAttributeBlock.default({
    AGI: 0,
    FOR: 0,
    INT: 0,
    PRE: 0,
    VIG: 0,
  }),
  resources: z.object({
    life: z.object({ current: integer.min(0).max(9999), max: integer.min(0).max(9999) }),
    sanity: z.object({ current: integer.min(0).max(9999), max: integer.min(0).max(9999) }),
    effort: z.object({ current: integer.min(0).max(9999), max: integer.min(0).max(9999) }),
  }),
  skills: z.array(skillSchema).max(100),
  items: z.array(itemSchema).max(300),
  /** Ofertas de troca feitas por este agente e ainda sem resposta. */
  offers: z
    .array(
      z.object({
        id: z.string(),
        itemId: z.string(),
        itemName: z.string().max(120),
        quantity: integer.min(1).max(999),
        to: z.string(),
        toName: z.string().max(120),
        secret: z.boolean().default(false),
        at: z.string().max(64),
      }),
    )
    .max(50)
    .default([]),
  /** Avisos para o dono: itens recebidos, removidos pelo mestre, trocas respondidas. */
  notices: z
    .array(z.object({ id: z.string(), text: z.string().max(300), at: z.string().max(64) }))
    .max(30)
    .default([]),
});
export type Sheet = z.infer<typeof sheetSchema>;
export type Item = z.infer<typeof itemSchema>;
export type Attribute = (typeof attributes)[number];
export type Character = {
  id: string;
  owner_id: string;
  campaign_id: string | null;
  name: string;
  sheet: Sheet;
  updated_at: string;
  /** Só para quem vê a ficha de um colega: links temporários das imagens, gerados pelo servidor. */
  shared?: { portrait: string; images: Record<string, string> };
};
export type Campaign = {
  id: string;
  name: string;
  description: string;
  owner_id: string;
  invite_code: string;
};
export type RollResult = { total: number; output: string };
export type GameRoll = {
  id: string;
  owner_id: string;
  character_id: string | null;
  campaign_id: string | null;
  character_name: string;
  label: string;
  expression: string;
  result: RollResult;
  audience: "all" | "private";
  created_at: string;
};
export type ResourceCosts = { life: number; sanity: number; effort: number };
export type ItemUse = {
  id: string;
  owner_id: string;
  character_id: string;
  campaign_id: string | null;
  character_name: string;
  item_id: string;
  item_name: string;
  item_kind: Item["kind"];
  costs: ResourceCosts;
  quantity_used: number;
  created_at: string;
};
export const skillDefaults: [string, Attribute][] = [
  ["Acrobacia", "AGI"],
  ["Adestramento", "PRE"],
  ["Artes", "PRE"],
  ["Atletismo", "FOR"],
  ["Atualidades", "INT"],
  ["Ciências", "INT"],
  ["Crime", "AGI"],
  ["Diplomacia", "PRE"],
  ["Enganação", "PRE"],
  ["Fortitude", "VIG"],
  ["Furtividade", "AGI"],
  ["Iniciativa", "AGI"],
  ["Intimidação", "PRE"],
  ["Intuição", "PRE"],
  ["Investigação", "INT"],
  ["Luta", "FOR"],
  ["Medicina", "INT"],
  ["Ocultismo", "INT"],
  ["Percepção", "PRE"],
  ["Pilotagem", "AGI"],
  ["Pontaria", "AGI"],
  ["Profissão", "INT"],
  ["Reflexos", "AGI"],
  ["Religião", "PRE"],
  ["Sobrevivência", "INT"],
  ["Tática", "INT"],
  ["Tecnologia", "INT"],
  ["Vontade", "PRE"],
];
export const classOptions = ["Combatente", "Especialista", "Ocultista", "Devoto"] as const;
const classProgression = {
  Combatente: { life: [20, 4], effort: [2, 2], sanity: [12, 3] },
  Especialista: { life: [16, 3], effort: [3, 3], sanity: [16, 4] },
  Ocultista: { life: [12, 2], effort: [4, 4], sanity: [20, 5] },
  // Homebrew Ordem Símia v0.6, p. 62.
  Devoto: { life: [14, 3], effort: [3, 3], sanity: [18, 4] },
} as const;
export const resourceKeys = ["life", "sanity", "effort"] as const;
export const trainingDegrees = [
  { value: 0, label: "Destreinado" },
  { value: 5, label: "Treinado" },
  { value: 10, label: "Veterano" },
  { value: 15, label: "Expert" },
] as const;
export function trainingLabel(value: number) {
  return (
    trainingDegrees.find((degree) => degree.value === value)?.label ?? `Personalizado (+${value})`
  );
}
/** Atributo que o livro usa para a perícia (null para perícias personalizadas). */
export function defaultSkillAttribute(name: string): Attribute | null {
  return skillDefaults.find(([skill]) => skill === name)?.[1] ?? null;
}
export type RollBonus = { label: string; value: number };
/** Bônus somados num teste de perícia, na ordem em que aparecem na animação. */
export function skillRollBonuses(
  skill: Pick<Sheet["skills"][number], "training" | "bonus">,
): RollBonus[] {
  return [
    { label: trainingLabel(skill.training), value: skill.training },
    { label: "Bônus", value: skill.bonus },
  ].filter((entry) => entry.value !== 0);
}
export function isDefaultSkill(name: string) {
  return skillDefaults.some(([skill]) => skill === name);
}
/** Nível de exposição: NEX 5% = 1 … NEX 99% = 20. */
export function nexLevel(nex: number) {
  return Math.max(1, Math.min(20, Math.ceil(nex / 5)));
}
/** Limite de PE que pode ser gasto por turno (igual ao nível de NEX). */
export function effortLimitPerTurn(sheet: Pick<Sheet, "nex"> & { effortLimitBonus?: number }) {
  return Math.max(0, nexLevel(sheet.nex) + (sheet.effortLimitBonus ?? 0));
}
/** Capacidade de carga: 5 espaços por ponto de Força; com Força 0, 2 espaços. */
export function carryCapacity(sheet: Sheet) {
  const strength = effectiveAttribute(sheet, "FOR");
  return Math.max(0, (strength === 0 ? 2 : strength * 5) + sheet.carryBonus);
}
/** Espaços ocupados por armas e itens do inventário (espaços por unidade × quantidade). */
export function carriedLoad(sheet: Pick<Sheet, "items">) {
  const total = sheet.items.reduce(
    (sum, item) =>
      item.kind === "combate" || item.kind === "inventario"
        ? sum + item.weight * item.quantity
        : sum,
    0,
  );
  return Math.round(total * 10) / 10;
}
export function automaticMaximums(
  sheet: Pick<Sheet, "className" | "nex" | "attributes">,
): Record<(typeof resourceKeys)[number], number> | null {
  const rule = classProgression[sheet.className as keyof typeof classProgression];
  if (!rule) return null;
  const level = nexLevel(sheet.nex);
  const vig = sheet.attributes.VIG;
  const pre = sheet.attributes.PRE;
  return {
    life: rule.life[0] + vig + (level - 1) * (rule.life[1] + vig),
    sanity: rule.sanity[0] + (level - 1) * rule.sanity[1],
    effort: rule.effort[0] + pre + (level - 1) * (rule.effort[1] + pre),
  };
}
export function recalculateResources(sheet: Sheet): Sheet["resources"] {
  const maximums = automaticMaximums(sheet);
  if (!maximums) return sheet.resources;
  return {
    life: {
      max: maximums.life,
      current: clampResource(
        sheet.resources.life.current + maximums.life - sheet.resources.life.max,
        maximums.life,
      ),
    },
    sanity: {
      max: maximums.sanity,
      current: clampResource(
        sheet.resources.sanity.current + maximums.sanity - sheet.resources.sanity.max,
        maximums.sanity,
      ),
    },
    effort: {
      max: maximums.effort,
      current: clampResource(
        sheet.resources.effort.current + maximums.effort - sheet.resources.effort.max,
        maximums.effort,
      ),
    },
  };
}
export function applyAutomaticResources(sheet: Sheet): Sheet {
  return sheet.autoResources ? { ...sheet, resources: recalculateResources(sheet) } : sheet;
}
export type MergeBase = Pick<Sheet, "resources" | "items" | "offers" | "notices">;
/**
 * Junção em três vias de listas com id: o que o dono mudou desde a versão que conhecia vale;
 * o que outra pessoa (mestre, colega, servidor) incluiu ou removeu nesse meio-tempo também vale.
 */
export function mergeById<T extends { id: string }>(base: T[], incoming: T[], stored: T[]): T[] {
  const baseById = new Map(base.map((entry) => [entry.id, entry]));
  const storedById = new Map(stored.map((entry) => [entry.id, entry]));
  const incomingIds = new Set(incoming.map((entry) => entry.id));
  const result: T[] = [];
  for (const entry of incoming) {
    const before = baseById.get(entry.id);
    if (!before) {
      result.push(entry); // o dono acabou de criar
      continue;
    }
    const now = storedById.get(entry.id);
    if (!now) continue; // outra pessoa removeu
    result.push(JSON.stringify(entry) !== JSON.stringify(before) ? entry : now);
  }
  for (const entry of stored)
    if (!incomingIds.has(entry.id) && !baseById.has(entry.id)) result.push(entry); // outra pessoa incluiu
  return result;
}
/**
 * Junta a ficha enviada pelo dono com a versão atual do banco sem apagar o que mudou em
 * paralelo: PV/SAN/PE ajustados pelo mestre, itens dados ou removidos, trocas e avisos.
 */
export function mergeOwnerSheet(incoming: Sheet, base: MergeBase, stored: MergeBase): Sheet {
  const pick = (key: (typeof resourceKeys)[number]) => {
    const next = incoming.resources[key];
    // No modo automático, mudar atributo/NEX altera o máximo e o atual juntos (a diferença
    // se mantém); só conta como alteração do dono quando essa diferença muda.
    const was = base.resources[key];
    const changed = incoming.autoResources
      ? next.current - next.max !== was.current - was.max
      : next.current !== was.current || next.max !== was.max;
    if (changed) return next;
    const now = stored.resources[key];
    if (!incoming.autoResources) return now;
    const max = next.max;
    return { max, current: clampResource(now.current + max - now.max, max) };
  };
  return {
    ...incoming,
    resources: { life: pick("life"), sanity: pick("sanity"), effort: pick("effort") },
    items: mergeById(base.items, incoming.items, stored.items),
    offers: mergeById(base.offers, incoming.offers, stored.offers),
    notices: mergeById(base.notices, incoming.notices, stored.notices),
  };
}
export function effectiveAttribute(sheet: Sheet, attribute: Attribute) {
  return Math.max(0, sheet.attributes[attribute] + sheet.temporaryAttributes[attribute]);
}
export function isEquipment(item: Pick<Item, "kind" | "itemType">) {
  return item.itemType === "equipment" && (item.kind === "combate" || item.kind === "inventario");
}
export function isUsableItem(item: Pick<Item, "kind" | "itemType">) {
  return item.kind === "habilidades" || item.kind === "rituais" || item.itemType === "consumable";
}
export function itemCosts(item: Pick<Item, "cost" | "sanityCost" | "lifeCost">): ResourceCosts {
  return { life: item.lifeCost, sanity: item.sanityCost, effort: item.cost };
}
export function canUseItem(sheet: Sheet, item: Item) {
  if (!isUsableItem(item)) return false;
  if (item.itemType === "consumable" && item.quantity < 1) return false;
  const costs = itemCosts(item);
  return (
    sheet.resources.life.current >= costs.life &&
    sheet.resources.sanity.current >= costs.sanity &&
    sheet.resources.effort.current >= costs.effort
  );
}
export function consumeItem(sheet: Sheet, itemId: string): Sheet {
  const item = sheet.items.find((candidate) => candidate.id === itemId);
  if (!item || !canUseItem(sheet, item)) throw new Error("Este registro não pode ser usado agora.");
  const costs = itemCosts(item);
  return {
    ...sheet,
    resources: {
      life: { ...sheet.resources.life, current: sheet.resources.life.current - costs.life },
      sanity: {
        ...sheet.resources.sanity,
        current: sheet.resources.sanity.current - costs.sanity,
      },
      effort: {
        ...sheet.resources.effort,
        current: sheet.resources.effort.current - costs.effort,
      },
    },
    items: sheet.items.map((candidate) =>
      candidate.id === itemId && candidate.itemType === "consumable"
        ? { ...candidate, quantity: candidate.quantity - 1 }
        : candidate,
    ),
  };
}
export function automaticDefense(sheet: Sheet) {
  const equipment = sheet.items.reduce(
    (total, item) => total + (isEquipment(item) && item.equipped ? item.defenseBonus : 0),
    0,
  );
  return Math.max(
    0,
    Math.min(999, 10 + effectiveAttribute(sheet, "AGI") + equipment + sheet.defenseBonus),
  );
}
export function applyAutomaticRules(sheet: Sheet): Sheet {
  const withResources = applyAutomaticResources(sheet);
  return withResources.autoDefense
    ? { ...withResources, defense: automaticDefense(withResources) }
    : withResources;
}
export function newSheet(): Sheet {
  const sheet: Sheet = {
    player: "",
    origin: "",
    className: "Especialista",
    track: "",
    nex: 5,
    defense: 11,
    autoDefense: true,
    defenseBonus: 0,
    carryBonus: 0,
    effortLimitBonus: 0,
    movement: 9,
    portrait: "",
    notes: "",
    autoResources: true,
    attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
    temporaryAttributes: { AGI: 0, FOR: 0, INT: 0, PRE: 0, VIG: 0 },
    resources: {
      life: { current: 0, max: 0 },
      sanity: { current: 0, max: 0 },
      effort: { current: 0, max: 0 },
    },
    skills: skillDefaults.map(([name, attribute]) => ({ name, attribute, training: 0, bonus: 0 })),
    items: [],
    offers: [],
    notices: [],
  };
  const maximums = automaticMaximums(sheet);
  if (!maximums) throw new Error("Classe inicial inválida.");
  return {
    ...sheet,
    resources: {
      life: { current: maximums.life, max: maximums.life },
      sanity: { current: maximums.sanity, max: maximums.sanity },
      effort: { current: maximums.effort, max: maximums.effort },
    },
  };
}
export function exampleCharacter(): Character {
  const sheet = newSheet();
  sheet.player = "Jogador";
  sheet.origin = "Investigador";
  sheet.className = "Especialista";
  sheet.track = "Infiltrador";
  sheet.nex = 35;
  sheet.autoResources = false;
  sheet.attributes = { AGI: 3, FOR: 1, INT: 3, PRE: 2, VIG: 2 };
  sheet.resources = {
    life: { current: 38, max: 42 },
    sanity: { current: 35, max: 56 },
    effort: { current: 21, max: 28 },
  };
  sheet.defense = 18;
  sheet.defenseBonus = 5;
  sheet.skills = sheet.skills.map((s) => ({
    ...s,
    training: ["Investigação", "Furtividade", "Pontaria", "Percepção", "Tecnologia"].includes(
      s.name,
    )
      ? 5
      : 0,
  }));
  sheet.items = [
    {
      id: "sample-1",
      name: "Revólver",
      kind: "combate",
      itemType: "equipment",
      equipped: true,
      expression: "2d6",
      critical: "19 / x3",
      testAttribute: "AGI",
      testBonus: 5,
      defenseBonus: 0,
      description: "Alcance curto · Balístico",
      cost: 0,
      sanityCost: 0,
      lifeCost: 0,
      quantity: 1,
      weight: 1,
      image: "",
      attachments: [],
      secret: false,
      newFrom: "",
    },
    {
      id: "sample-2",
      name: "Punhal",
      kind: "combate",
      itemType: "equipment",
      equipped: false,
      expression: "1d4",
      critical: "x2",
      testAttribute: "FOR",
      testBonus: 0,
      defenseBonus: 0,
      description: "Corpo a corpo · Perfuração",
      cost: 0,
      sanityCost: 0,
      lifeCost: 0,
      quantity: 1,
      weight: 1,
      image: "",
      attachments: [],
      secret: false,
      newFrom: "",
    },
  ];
  return {
    id: "example",
    owner_id: "example",
    campaign_id: null,
    name: "Alex Ventura",
    sheet,
    updated_at: "",
  };
}
export function attributeExpression(value: number, bonus = 0) {
  return `${value === 0 ? 2 : value}d20${value === 0 ? "kl1" : "kh1"}${bonus >= 0 ? "+" : ""}${bonus}`;
}
export function clampResource(value: number, max: number) {
  return Math.min(Math.max(0, Math.round(value)), Math.max(0, max));
}
export function canSeeRoll(
  roll: { owner_id: string; campaign_id: string | null; audience: string },
  userId: string,
  masterId: string | null,
  member: boolean,
) {
  return (
    roll.owner_id === userId ||
    (roll.campaign_id !== null && (masterId === userId || (roll.audience === "all" && member)))
  );
}
export function decodeExport(raw: unknown) {
  const data = z
    .object({
      format: z.literal("limiar-sheet"),
      version: z.literal(1),
      character: z.object({ name: z.string().min(1).max(120), sheet: sheetSchema }),
    })
    .parse(raw);
  return data.character;
}
export function exportCharacter(character: Character) {
  return {
    format: "limiar-sheet",
    version: 1,
    character: {
      name: character.name,
      sheet: {
        ...character.sheet,
        portrait: "",
        items: character.sheet.items.map((item) => ({
          ...item,
          image: "",
          attachments: [],
          newFrom: "",
        })),
        offers: [],
        notices: [],
      },
    },
  };
}
export function metadata(title: string, description: string, image?: string) {
  return {
    meta: [
      { title: `${title} — Eclipse` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — Eclipse` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
    ],
  };
}
