import { z } from "zod";
import { weaponInfo } from "./catalog/weapon-info";
export const attributes = ["AGI", "FOR", "INT", "PRE", "VIG"] as const;
export const attributeNames = {
  AGI: "Agilidade",
  FOR: "Força",
  INT: "Intelecto",
  PRE: "Presença",
  VIG: "Vigor",
};
const integer = z.number().int();
/** Tipos de dano do livro: físicos, paranormais e outros. */
export const damageTypes = [
  "Balístico",
  "Corte",
  "Impacto",
  "Perfuração",
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
  "Mental",
  "Eletricidade",
  "Fogo",
  "Frio",
  "Químico",
] as const;
export const ritualElements = ["Sangue", "Morte", "Conhecimento", "Energia", "Medo"] as const;
export const rangeOptions = [
  "Corpo a corpo",
  "Pessoal",
  "Toque",
  "Curto",
  "Médio",
  "Longo",
  "Extremo",
] as const;
/** Resistência a dano por tipo (só os tipos com valor aparecem). */
const resistanceBlock = z.record(z.string().max(40), integer.min(0).max(999)).default({});
export const attachmentSchema = z.object({
  path: z.string().min(1).max(500),
  name: z.string().max(200),
  type: z.enum(["image", "pdf"]),
});
export type Attachment = z.infer<typeof attachmentSchema>;
export const conditionEffectSchema = z.object({
  /** dados: ±d20 nos testes do atributo; testes: bônus fixo em todos os testes;
   *  pericia: bônus fixo numa perícia; defesa e deslocamento: valor somado. */
  type: z.enum(["dados", "testes", "pericia", "defesa", "deslocamento"]),
  target: z.string().max(60).default(""),
  value: integer.min(-99).max(99),
});
export type ConditionEffect = z.infer<typeof conditionEffectSchema>;
export const conditionEffectsSchema = z.array(conditionEffectSchema).max(20).default([]);
/** O que um item faz ao ser usado: recupera um recurso (ou dá pontos temporários) e/ou dá efeitos. */
export const onUseSchema = z
  .object({
    resource: z.enum(["", "life", "sanity", "effort"]).default(""),
    /** Quantidade: número ou dados (ex.: 2d8+2). */
    amount: z.string().max(60).default(""),
    /** Pontos temporários (acima do máximo, somem no fim da cena) em vez de recuperar. */
    temporary: z.boolean().default(false),
    effects: conditionEffectsSchema,
    /** Duração dos efeitos (texto livre, ex.: "1d4 rodadas", "cena"). */
    duration: z.string().max(60).default(""),
  })
  .default({ resource: "", amount: "", temporary: false, effects: [], duration: "" });
export type OnUse = z.infer<typeof onUseSchema>;
// ---------- Armas: classificação e melhorias ----------
export const proficiencies = ["simples", "taticas", "pesadas"] as const;
export const proficiencyLabels: Record<(typeof proficiencies)[number], string> = {
  simples: "Armas simples",
  taticas: "Armas táticas",
  pesadas: "Armas pesadas",
};
export const weaponTypes = ["corpo", "arremesso", "disparo", "fogo"] as const;
export type WeaponType = (typeof weaponTypes)[number];
export const weaponTypeLabels: Record<WeaponType, string> = {
  corpo: "Corpo a corpo",
  arremesso: "Arremesso",
  disparo: "Disparo",
  fogo: "Arma de fogo",
};
export const grips = ["leve", "uma", "duas"] as const;
export const gripLabels: Record<(typeof grips)[number], string> = {
  leve: "Leve",
  uma: "Uma mão",
  duas: "Duas mãos",
};
/** Efeitos numéricos de uma melhoria (o resto fica só no texto). */
export const modEffectsSchema = z
  .object({
    /** Bônus fixo no ataque. */
    attack: integer.min(-20).max(20).default(0),
    /** Dados a mais (+) ou a menos (−) no teste de ataque. */
    attackDice: integer.min(-5).max(5).default(0),
    /** Dados de dano a mais, do mesmo tipo (2d6 → 3d6). */
    damageDice: integer.min(0).max(5).default(0),
    /** Passos de dano (1d6 → 1d8 → 1d10 → 1d12 → 3d6). */
    damageStep: integer.min(0).max(5).default(0),
    /** Dano fixo somado. */
    damage: integer.min(-20).max(50).default(0),
    /** Margem de ameaça a mais (19 → 17 com +2). */
    threat: integer.min(0).max(10).default(0),
    multiplier: integer.min(0).max(5).default(0),
    /** Espaços (negativo reduz). */
    slots: integer.min(-5).max(5).default(0),
    defense: integer.min(-10).max(10).default(0),
    /** Categorias de alcance a mais (curto → médio). */
    range: integer.min(0).max(3).default(0),
    /** Categorias de empunhadura a menos (duas mãos → uma mão). */
    grip: integer.min(0).max(2).default(0),
  })
  .default({
    attack: 0,
    attackDice: 0,
    damageDice: 0,
    damageStep: 0,
    damage: 0,
    threat: 0,
    multiplier: 0,
    slots: 0,
    defense: 0,
    range: 0,
    grip: 0,
  });
export type ModEffects = z.infer<typeof modEffectsSchema>;
export const modificationSchema = z.object({
  id: z.string().max(60),
  name: z.string().min(1).max(80),
  description: z.string().max(2000).default(""),
  effects: modEffectsSchema,
});
export type Modification = z.infer<typeof modificationSchema>;
export const itemSections = [
  "protecao",
  "equipamento",
  "consumivel",
  "municao",
  "documento",
  "outro",
] as const;
export type ItemSection = (typeof itemSections)[number];
export const sectionLabels: Record<ItemSection, string> = {
  protecao: "Proteções",
  equipamento: "Equipamentos",
  consumivel: "Consumíveis",
  municao: "Munição",
  documento: "Documentos",
  outro: "Outros",
};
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
  /** Categoria do item (0 a IV), que conta no limite da patente. */
  category: integer.min(0).max(4).default(0),
  // Ataques
  /** Menor resultado natural no d20 que já é crítico (20 = só o 20 natural). */
  threat: integer.min(2).max(20).default(20),
  /** Multiplicador dos dados de dano no crítico. */
  multiplier: integer.min(2).max(10).default(2),
  damageType: z.string().max(40).default(""),
  range: z.string().max(40).default(""),
  /** Perícia somada ao ataque: "auto" = Luta com Força, Pontaria com Agilidade. */
  attackSkill: z.string().max(60).default("auto"),
  /** Resistências a dano que o equipamento dá enquanto estiver em uso. */
  resistances: resistanceBlock,
  /** Penalidade de carga enquanto vestido (proteção pesada: 5). */
  loadPenalty: integer.min(0).max(20).default(0),
  /** Soma Força no dano: "auto" = só armas corpo a corpo. */
  strengthDamage: z.enum(["auto", "sim", "nao"]).default("auto"),
  // Rituais
  circle: integer.min(1).max(4).default(1),
  element: z.string().max(40).default(""),
  execution: z.string().max(60).default(""),
  target: z.string().max(120).default(""),
  duration: z.string().max(60).default(""),
  resistance: z.string().max(120).default(""),
  /** PE a mais para as versões Discente e Verdadeira (0 = o ritual não tem a versão). */
  discentCost: integer.min(0).max(99).default(0),
  trueCost: integer.min(0).max(99).default(0),
  discentText: z.string().max(3000).default(""),
  trueText: z.string().max(3000).default(""),
  /** Sub-aba do inventário ("auto" = pelo tipo do item). */
  section: z.enum(["auto", ...itemSections]).default("auto"),
  onUse: onUseSchema,
  /** Fica no HUD enquanto ativo (sustentado ou concentração), cobrando PE no início de cada turno. */
  sustained: z.boolean().default(false),
  upkeep: integer.min(0).max(20).default(1),
  /** De onde veio no catálogo (classe, trilha, paranormal, origem, geral, versatilidade). */
  source: z.string().max(40).default(""),
  // Classificação da arma
  proficiency: z.enum(["", ...proficiencies]).default(""),
  weaponType: z.enum(["", ...weaponTypes]).default(""),
  grip: z.enum(["", ...grips]).default(""),
  /** Dano secundário, com tipo próprio (ex.: 1d8 de Conhecimento). */
  secondaryDamage: z.string().max(100).default(""),
  secondaryType: z.string().max(40).default(""),
  /** O dano secundário também multiplica no crítico (padrão do livro: dados extras não). */
  secondaryCritical: z.boolean().default(false),
  /** Melhorias/modificações: cada uma sobe a categoria em I e pode ter efeitos numéricos. */
  modifications: z.array(modificationSchema).max(12).default([]),
});
/** Fichas antigas guardavam o crítico como texto ("19 / x3"); converte quando ainda não há margem. */
function legacyCritical(raw: unknown) {
  if (!raw || typeof raw !== "object") return raw;
  const item = raw as Record<string, unknown>;
  const text = item["critical"];
  if (item["threat"] !== undefined || typeof text !== "string" || item["kind"] !== "combate")
    return raw;
  const multiplier = /x\s*(\d+)/i.exec(text)?.[1];
  const threat = /^\s*(\d{1,2})/.exec(text)?.[1];
  return {
    ...item,
    ...(threat && Number(threat) >= 2 && Number(threat) <= 20 ? { threat: Number(threat) } : {}),
    ...(multiplier && Number(multiplier) >= 2 && Number(multiplier) <= 10
      ? { multiplier: Number(multiplier) }
      : {}),
  };
}
export const itemSchema = z.preprocess(legacyCritical, itemFields).transform((item) => {
  const itemType = item.itemType ?? (item.kind === "combate" ? "equipment" : "common");
  const equippable =
    itemType === "equipment" && (item.kind === "combate" || item.kind === "inventario");
  // Armas antigas com o nome de uma arma do catálogo ganham tipo, proficiência e empunhadura.
  const info =
    item.kind === "combate" && !item.weaponType && !item.proficiency && !item.grip
      ? weaponInfo(item.name)
      : {};
  return { ...item, ...info, itemType, equipped: equippable ? item.equipped : false };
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
  /** Pontos de prestígio e patente ("" = patente calculada pelo prestígio). */
  prestige: integer.min(0).max(9999).default(0),
  rank: z.string().max(40).default(""),
  /** Ajuste no limite de itens por categoria (I, II, III, IV), para poderes e regras da casa. */
  itemLimitBonus: z.array(integer.min(-9).max(99)).length(4).default([0, 0, 0, 0]),
  /** Limite de crédito ("" = o da patente). */
  credit: z.string().max(40).default(""),
  /** Resistências a dano próprias do agente (poderes, rituais, regras da casa). */
  resistances: resistanceBlock,
  /** Turnos seguidos em Morrendo (PV 0) e Enlouquecendo (SAN 0) nesta cena. */
  dying: integer.min(0).max(9).default(0),
  maddening: integer.min(0).max(9).default(0),
  /** Bônus na DT dos rituais. */
  ritualDcBonus: integer.min(-99).max(99).default(0),
  /** Pontos temporários (acima do máximo; somem no fim da cena). */
  tempPoints: z
    .object({
      life: integer.min(0).max(999),
      sanity: integer.min(0).max(999),
      effort: integer.min(0).max(999),
    })
    .default({ life: 0, sanity: 0, effort: 0 }),
  /** Efeitos ativos no HUD: sustentados/concentração (cobram PE por turno) e bônus temporários. */
  activeEffects: z
    .array(
      z.object({
        id: z.string().max(80),
        name: z.string().max(120),
        kind: z.enum(["sustentado", "temporario"]),
        upkeep: integer.min(0).max(20).default(0),
        effects: conditionEffectsSchema,
        duration: z.string().max(60).default(""),
        source: z.string().max(120).default(""),
      }),
    )
    .max(30)
    .default([]),
  /** PE gastos no turno atual (para o limite de PE por turno). */
  turnSpent: integer.min(0).max(999).default(0),
  movement: z.number().min(0).max(999),
  portrait: z.string().max(500),
  notes: z.string().max(30000),
  /** Seções da aba Descrição (as anotações livres continuam em notes). */
  bio: z
    .object({
      appearance: z.string().max(10000).default(""),
      personality: z.string().max(10000).default(""),
      history: z.string().max(20000).default(""),
      objective: z.string().max(10000).default(""),
      allies: z.string().max(10000).default(""),
      fears: z.string().max(10000).default(""),
    })
    .default({
      appearance: "",
      personality: "",
      history: "",
      objective: "",
      allies: "",
      fears: "",
    }),
  /** Proficiências do agente (null = as da classe). */
  proficiencyList: z
    .array(z.enum([...proficiencies, "leves", "pesadasProtecao"]))
    .max(10)
    .nullable()
    .default(null),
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
        ? sum + effectiveItem(item).weight * item.quantity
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
export type MergeBase = Pick<
  Sheet,
  "resources" | "items" | "offers" | "notices" | "activeEffects" | "tempPoints"
>;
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
    activeEffects: mergeById(base.activeEffects, incoming.activeEffects, stored.activeEffects),
    tempPoints: {
      life:
        incoming.tempPoints.life !== base.tempPoints.life
          ? incoming.tempPoints.life
          : stored.tempPoints.life,
      sanity:
        incoming.tempPoints.sanity !== base.tempPoints.sanity
          ? incoming.tempPoints.sanity
          : stored.tempPoints.sanity,
      effort:
        incoming.tempPoints.effort !== base.tempPoints.effort
          ? incoming.tempPoints.effort
          : stored.tempPoints.effort,
    },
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
  return canPay(sheet, itemCosts(item));
}
export function consumeItem(sheet: Sheet, itemId: string): Sheet {
  const item = sheet.items.find((candidate) => candidate.id === itemId);
  if (!item || !canUseItem(sheet, item)) throw new Error("Este registro não pode ser usado agora.");
  const costs = itemCosts(item);
  return {
    ...payCosts(sheet, costs),
    items: sheet.items.map((candidate) =>
      candidate.id === itemId && candidate.itemType === "consumable"
        ? { ...candidate, quantity: candidate.quantity - 1 }
        : candidate,
    ),
  };
}
export function automaticDefense(sheet: Sheet) {
  const equipment = sheet.items.reduce(
    (total, item) =>
      total + (isEquipment(item) && item.equipped ? effectiveItem(item).defenseBonus : 0),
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
// ---------- Patente, categorias e crédito ----------
export const categoryLabels = ["0", "I", "II", "III", "IV"] as const;
export const creditLevels = ["Baixo", "Médio", "Alto", "Ilimitado"] as const;
/** Patentes do livro básico: prestígio mínimo, limite de itens por categoria (I–IV) e crédito. */
export const ranks = [
  { name: "Recruta", prestige: 0, limits: [2, 0, 0, 0], credit: "Baixo" },
  { name: "Operador", prestige: 20, limits: [3, 1, 0, 0], credit: "Médio" },
  { name: "Agente especial", prestige: 50, limits: [3, 2, 1, 0], credit: "Médio" },
  { name: "Oficial de operações", prestige: 100, limits: [3, 3, 2, 1], credit: "Alto" },
  { name: "Agente de elite", prestige: 200, limits: [3, 3, 3, 2], credit: "Ilimitado" },
] as const;
export type Rank = (typeof ranks)[number];
export function rankByPrestige(prestige: number): Rank {
  return [...ranks].reverse().find((rank) => prestige >= rank.prestige) ?? ranks[0];
}
/** Patente em uso: a escolhida na ficha ou a que o prestígio dá. */
export function currentRank(sheet: Pick<Sheet, "rank" | "prestige">): Rank {
  return ranks.find((rank) => rank.name === sheet.rank) ?? rankByPrestige(sheet.prestige);
}
export function itemLimits(sheet: Pick<Sheet, "rank" | "prestige" | "itemLimitBonus">) {
  const base = currentRank(sheet).limits;
  return base.map((value, index) => Math.max(0, value + (sheet.itemLimitBonus[index] ?? 0)));
}
export function creditLimit(sheet: Pick<Sheet, "rank" | "prestige" | "credit">) {
  return sheet.credit || currentRank(sheet).credit;
}
/** Itens de categoria I a IV carregados (armas e inventário, contando a quantidade). */
export function itemsPerCategory(sheet: Pick<Sheet, "items">) {
  const counts = [0, 0, 0, 0];
  for (const item of sheet.items) {
    if (item.kind !== "combate" && item.kind !== "inventario") continue;
    const category = effectiveItem(item).category;
    if (category < 1) continue;
    counts[category - 1] = (counts[category - 1] ?? 0) + Math.max(0, Math.ceil(item.quantity));
  }
  return counts;
}
// ---------- Estados de PV e SAN ----------
/** Turnos em Morrendo/Enlouquecendo até o agente morrer ou enlouquecer de vez. */
export const criticalTurns = 3;
export function lifeState(sheet: Pick<Sheet, "resources">) {
  const { current, max } = sheet.resources.life;
  if (max > 0 && current <= 0) return "morrendo" as const;
  if (max > 0 && current <= max / 2) return "machucado" as const;
  return null;
}
export function sanityState(sheet: Pick<Sheet, "resources">) {
  const { current, max } = sheet.resources.sanity;
  if (max > 0 && current <= 0) return "enlouquecendo" as const;
  if (max > 0 && current <= max / 2) return "perturbado" as const;
  return null;
}
// ---------- Ataques, resistências e reações ----------
export function skillBonus(sheet: Pick<Sheet, "skills">, name: string) {
  const skill = sheet.skills.find((entry) => entry.name === name);
  return skill ? { skill, total: skill.training + skill.bonus } : null;
}
/** Perícia usada no ataque da arma (null = nenhuma). */
export function attackSkillName(item: Pick<Item, "attackSkill" | "testAttribute">) {
  if (item.attackSkill === "auto")
    return item.testAttribute === "FOR" ? "Luta" : item.testAttribute === "AGI" ? "Pontaria" : null;
  return item.attackSkill || null;
}
/** Bônus somados no teste de ataque, na ordem da animação. */
export function attackBonuses(sheet: Pick<Sheet, "skills">, item: Item): RollBonus[] {
  const name = attackSkillName(item);
  const found = name ? skillBonus(sheet, name) : null;
  return [
    ...(found
      ? skillRollBonuses(found.skill).map((bonus) => ({
          ...bonus,
          label: `${bonus.label} (${name})`,
        }))
      : []),
    { label: "Bônus da arma", value: effectiveItem(item).testBonus },
  ].filter((bonus) => bonus.value !== 0);
}
/** Dano crítico: multiplica só os dados (2d6+3 ×2 → 4d6+3). */
export function criticalDamage(expression: string, multiplier: number) {
  return expression.replace(/(\d*)d(\d+)/gi, (_, count: string, sides: string) => {
    const dice = (count ? Number(count) : 1) * multiplier;
    return `${dice}d${sides}`;
  });
}
/** Faixa de crítico em texto: "20/x2", "19/x3". */
export function criticalText(item: Pick<Item, "threat" | "multiplier">) {
  return `${item.threat}${item.threat < 20 ? "–20" : ""}/x${item.multiplier}`;
}
/** Resistências da ficha somadas às dos equipamentos em uso. */
export function totalResistances(sheet: Pick<Sheet, "resistances" | "items">) {
  const total: Record<string, number> = { ...sheet.resistances };
  for (const item of sheet.items)
    if (isEquipment(item) && item.equipped)
      for (const [type, value] of Object.entries(item.resistances))
        total[type] = (total[type] ?? 0) + value;
  return Object.fromEntries(Object.entries(total).filter(([, value]) => value > 0));
}
/** Reações defensivas: Esquiva soma Reflexos na Defesa; Bloqueio dá RD igual a Fortitude. */
export function defensiveReactions(sheet: Sheet) {
  const reflexes = skillBonus(sheet, "Reflexos");
  const fortitude = skillBonus(sheet, "Fortitude");
  return {
    dodge: sheet.defense + (reflexes?.total ?? 0),
    dodgeTrained: (reflexes?.skill.training ?? 0) > 0,
    block: fortitude?.total ?? 0,
    blockTrained: (fortitude?.skill.training ?? 0) > 0,
  };
}
// ---------- Rituais ----------
/** DT para resistir aos rituais: 10 + limite de PE por turno + Presença (+ bônus). */
export function ritualDc(sheet: Sheet) {
  return 10 + effortLimitPerTurn(sheet) + effectiveAttribute(sheet, "PRE") + sheet.ritualDcBonus;
}
/** Pode pagar? Os pontos temporários contam junto com os atuais. */
export function canPay(sheet: Pick<Sheet, "resources" | "tempPoints">, costs: ResourceCosts) {
  return resourceKeys.every(
    (key) => sheet.resources[key].current + (sheet.tempPoints?.[key] ?? 0) >= costs[key],
  );
}
/** Tira PV/SAN/PE gastando primeiro os pontos temporários (como dano em PV temporários). */
export function payCosts<T extends Pick<Sheet, "resources" | "tempPoints">>(
  sheet: T,
  costs: ResourceCosts,
): T {
  const resources = { ...sheet.resources };
  const tempPoints = { ...sheet.tempPoints };
  for (const key of resourceKeys) {
    const amount = Math.max(0, costs[key]);
    if (!amount) continue;
    const fromTemp = Math.min(tempPoints[key] ?? 0, amount);
    tempPoints[key] = (tempPoints[key] ?? 0) - fromTemp;
    resources[key] = { ...resources[key], current: resources[key].current - (amount - fromTemp) };
  }
  return { ...sheet, resources, tempPoints };
}
export type RitualVersion = "normal" | "discente" | "verdadeiro";
export function versionCosts(item: Item, version: RitualVersion): ResourceCosts {
  const base = itemCosts(item);
  const extra =
    version === "discente" ? item.discentCost : version === "verdadeiro" ? item.trueCost : 0;
  return { ...base, effort: base.effort + extra };
}
// ---------- Perícias ----------
/** Marcadores do livro (Tabela 2.1): só treinada, penalidade de carga e exige kit. */
export const skillTraits: Record<string, { trainedOnly?: true; load?: true; kit?: true }> = {
  Acrobacia: { load: true },
  Adestramento: { trainedOnly: true },
  Artes: { trainedOnly: true },
  Ciências: { trainedOnly: true },
  Crime: { trainedOnly: true, load: true, kit: true },
  Enganação: { kit: true },
  Furtividade: { load: true },
  Medicina: { kit: true },
  Ocultismo: { trainedOnly: true },
  Pilotagem: { trainedOnly: true },
  Profissão: { trainedOnly: true },
  Religião: { trainedOnly: true },
  Tática: { trainedOnly: true },
  Tecnologia: { trainedOnly: true, kit: true },
};
/**
 * Penalidade de carga total: proteções que a impõem (pesada: –5) mais –5 se sobrecarregado.
 * Sobrecarregado também dá –5 na Defesa e –3m no deslocamento.
 */
export function loadPenalty(sheet: Sheet) {
  const overloaded = carriedLoad(sheet) > carryCapacity(sheet);
  const armor = sheet.items
    .filter((item) => isEquipment(item) && item.equipped)
    .reduce((sum, item) => sum + item.loadPenalty, 0);
  return {
    overloaded,
    skills: armor + (overloaded ? 5 : 0),
    defense: overloaded ? 5 : 0,
    movement: overloaded ? 3 : 0,
  };
}
/** Soma a Força no dano? Corpo a corpo e arremesso sim; disparo e fogo não. */
export function addsStrength(
  item: Pick<Item, "strengthDamage" | "attackSkill" | "testAttribute" | "range">,
) {
  if (item.strengthDamage === "sim") return true;
  if (item.strengthDamage === "nao") return false;
  return item.range === "Corpo a corpo" || attackSkillName(item) === "Luta";
}
/** Expressão de dano da arma (com Força quando cabe; no crítico só os dados multiplicam). */
export function weaponDamage(sheet: Sheet, raw: Item, critical = false) {
  const item = effectiveItem(raw);
  const base = critical ? criticalDamage(item.expression, item.multiplier) : item.expression;
  // Armas ágeis corpo a corpo (ataque com Agilidade) somam Agilidade no lugar da Força.
  const attribute = item.strengthDamage === "auto" && item.testAttribute === "AGI" ? "AGI" : "FOR";
  const strength = addsStrength(item) ? effectiveAttribute(sheet, attribute) : 0;
  return strength ? `${base}${strength > 0 ? "+" : ""}${strength}` : base;
}

/** Item em branco já com todos os campos (usa os padrões do esquema). */
export function blankItem(kind: Item["kind"], patch: Partial<Item> = {}): Item {
  return itemSchema.parse({
    id: crypto.randomUUID(),
    name: "Novo registro",
    kind,
    itemType: kind === "combate" ? "equipment" : "common",
    expression: "",
    description: "",
    critical: "",
    cost: 0,
    quantity: 1,
    weight: kind === "combate" || kind === "inventario" ? 1 : 0,
    ...patch,
  });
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
    prestige: 0,
    rank: "",
    itemLimitBonus: [0, 0, 0, 0],
    credit: "",
    resistances: {},
    dying: 0,
    maddening: 0,
    ritualDcBonus: 0,
    tempPoints: { life: 0, sanity: 0, effort: 0 },
    activeEffects: [],
    turnSpent: 0,
    movement: 9,
    portrait: "",
    notes: "",
    bio: { appearance: "", personality: "", history: "", objective: "", allies: "", fears: "" },
    proficiencyList: null,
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
  sheet.prestige = 25;
  sheet.items = [
    blankItem("combate", {
      id: "sample-1",
      name: "Revólver",
      equipped: true,
      expression: "2d6",
      threat: 19,
      multiplier: 3,
      damageType: "Balístico",
      range: "Curto",
      testAttribute: "AGI",
      category: 1,
      weight: 1,
    }),
    blankItem("combate", {
      id: "sample-2",
      name: "Punhal",
      expression: "1d4",
      damageType: "Perfuração",
      range: "Corpo a corpo",
      testAttribute: "FOR",
      weight: 1,
    }),
    blankItem("inventario", {
      id: "sample-3",
      name: "Colete leve",
      itemType: "equipment",
      equipped: true,
      defenseBonus: 5,
      category: 1,
      weight: 2,
    }),
    blankItem("inventario", {
      id: "sample-4",
      name: "Kit de perícia (Tecnologia)",
      weight: 1,
    }),
    blankItem("rituais", {
      id: "sample-5",
      name: "Decadência",
      element: "Morte",
      circle: 1,
      cost: 1,
      execution: "Padrão",
      range: "Toque",
      target: "1 ser",
      duration: "Instantânea",
      resistance: "Fortitude reduz à metade",
      expression: "2d8+2",
      discentCost: 2,
      trueCost: 5,
      description: "Exemplo de ritual: o alvo sofre dano de Morte.",
      discentText: "Versão mais forte, com mais dados de dano.",
      trueText: "Versão máxima, que atinge mais alvos.",
    }),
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
/**
 * Teste de atributo: rola tantos d20 quanto o atributo e fica com o maior. Com 0 (ou menos, por
 * penalidades de dados), rola 2 d20 (mais um por ponto abaixo de 0) e fica com o pior.
 */
export function attributeExpression(value: number, bonus = 0) {
  const flat = `${bonus >= 0 ? "+" : ""}${bonus}`;
  if (value <= 0) return `${Math.min(10, 2 - value)}d20kl1${flat}`;
  return `${Math.min(20, value)}d20kh1${flat}`;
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

// ---------- Condições ----------

export const conditionInputSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().max(4000).default(""),
  effects: conditionEffectsSchema,
});
export type Condition = {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  effects: ConditionEffect[];
  source_id: string | null;
  updated_at: string;
};
export type AppliedCondition = {
  id: string;
  campaign_id: string;
  character_id: string | null;
  combatant_id: string | null;
  condition_key: string;
  snapshot: { name: string; description: string; effects: ConditionEffect[] };
  duration_rounds: number | null;
  applied_round: number | null;
  note: string;
  created_at: string;
};
export type ConditionModifiers = {
  /** ±d20 por alvo: atributo, "todos", "ataque" ou nome de perícia. */
  dice: Record<string, number>;
  tests: number;
  skills: Record<string, number>;
  defense: number;
  movement: number;
};
export function conditionModifiers(
  applied: Pick<AppliedCondition, "snapshot">[],
): ConditionModifiers {
  const mods: ConditionModifiers = { dice: {}, tests: 0, skills: {}, defense: 0, movement: 0 };
  for (const entry of applied)
    for (const effect of entry.snapshot.effects ?? []) {
      if (effect.type === "dados") {
        const key = effect.target || "todos";
        mods.dice[key] = (mods.dice[key] ?? 0) + effect.value;
      } else if (effect.type === "testes") mods.tests += effect.value;
      else if (effect.type === "pericia" && effect.target)
        mods.skills[effect.target] = (mods.skills[effect.target] ?? 0) + effect.value;
      else if (effect.type === "defesa") mods.defense += effect.value;
      else if (effect.type === "deslocamento") mods.movement += effect.value;
    }
  return mods;
}
/** ±d20 que as condições dão num teste (atributo, perícia e se é ataque). */
export function conditionDice(
  mods: ConditionModifiers,
  attribute: Attribute,
  skill?: string | null,
  attack = false,
) {
  return (
    (mods.dice[attribute] ?? 0) +
    (mods.dice["todos"] ?? 0) +
    (skill ? (mods.dice[skill] ?? 0) : 0) +
    (attack ? (mods.dice["ataque"] ?? 0) : 0)
  );
}
/** Bônus fixo que as condições dão num teste (perícia opcional). */
export function conditionTestBonus(mods: ConditionModifiers, skill?: string) {
  return mods.tests + (skill ? (mods.skills[skill] ?? 0) : 0);
}
export function describeEffect(effect: ConditionEffect) {
  const signed = `${effect.value > 0 ? "+" : ""}${effect.value}`;
  if (effect.type === "dados")
    return `${signed}d20 em ${
      !effect.target || effect.target === "todos"
        ? "todos os testes"
        : effect.target === "ataque"
          ? "testes de ataque"
          : effect.target
    }`;
  if (effect.type === "testes") return `${signed} em todos os testes`;
  if (effect.type === "pericia") return `${signed} em ${effect.target || "perícia"}`;
  if (effect.type === "defesa") return `${signed} na Defesa`;
  return `${signed} m de deslocamento`;
}
// ---------- Criaturas ----------
export const creatureAttackSchema = z.object({
  id: z.string(),
  name: z.string().max(80),
  /** Dados de d20 do teste de ataque e bônus somado. */
  dice: integer.min(0).max(10).default(1),
  bonus: integer.min(-99).max(99).default(0),
  damage: z.string().max(100).default(""),
  damageType: z.string().max(40).default(""),
  threat: integer.min(2).max(20).default(20),
  multiplier: integer.min(2).max(10).default(2),
});
export type CreatureAttack = z.infer<typeof creatureAttackSchema>;
export const creatureDataSchema = z.object({
  element: z.string().max(40).default(""),
  /** Valor de desafio. */
  vd: integer.min(0).max(999).default(0),
  kind: z.string().max(80).default(""),
  life: integer.min(0).max(99999).default(10),
  defense: integer.min(0).max(999).default(10),
  movement: z.string().max(40).default("9m"),
  attributes: attributeBlock.default({ AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 }),
  /** Bônus nas perícias mais usadas pelo mestre. */
  initiative: integer.min(-99).max(99).default(0),
  perception: integer.min(-99).max(99).default(0),
  fortitude: integer.min(-99).max(99).default(0),
  reflexes: integer.min(-99).max(99).default(0),
  will: integer.min(-99).max(99).default(0),
  resistances: resistanceBlock,
  vulnerabilities: z.string().max(300).default(""),
  immunities: z.string().max(300).default(""),
  /** Presença perturbadora: DT do teste de Vontade, dano mental e NEX que fica imune. */
  presenceDc: integer.min(0).max(99).default(0),
  presenceDamage: z.string().max(60).default(""),
  presenceNex: integer.min(0).max(99).default(0),
  attacks: z.array(creatureAttackSchema).max(12).default([]),
  abilities: z.string().max(8000).default(""),
  notes: z.string().max(4000).default(""),
});
export type CreatureData = z.infer<typeof creatureDataSchema>;
export type Creature = {
  id: string;
  owner_id: string;
  name: string;
  image: string;
  data: CreatureData;
  updated_at: string;
};
// ---------- Combate ----------
export type Combat = {
  id: string;
  campaign_id: string;
  round: number;
  turn_index: number;
  active: boolean;
};
export type Combatant = {
  id: string;
  combat_id: string;
  kind: "character" | "creature";
  character_id: string | null;
  creature_id: string | null;
  name: string;
  initiative: number;
  position: number;
  /** Os jogadores não recebem o PV das criaturas (vem null). */
  life_current: number | null;
  life_max: number | null;
  data: CreatureData | null;
};
/** Ordem de iniciativa: maior primeiro; empate mantém a ordem em que entraram. */
export function initiativeOrder<T extends Pick<Combatant, "initiative" | "position">>(list: T[]) {
  return [...list].sort((a, b) => b.initiative - a.initiative || a.position - b.position);
}

// ---------- Organização da ficha ----------
/** Sub-aba do inventário: a escolhida ou a deduzida pelo tipo. */
export function itemSection(item: Item): ItemSection {
  if (item.section !== "auto") return item.section;
  if (item.itemType === "document") return "documento";
  if (item.itemType === "consumable") return "consumivel";
  if (
    item.itemType === "equipment" &&
    (item.defenseBonus > 0 || Object.keys(item.resistances).length)
  )
    return "protecao";
  return "equipamento";
}
/** Ritual ou poder que fica ativo cobrando PE (duração sustentada). */
export function isSustained(item: Item) {
  return item.sustained || (item.kind === "rituais" && /sustentad/i.test(item.duration));
}
/** Tem algo a fazer ao usar (recuperar recurso ou dar efeitos)? */
export function hasOnUse(item: Item) {
  return (!!item.onUse.resource && !!item.onUse.amount.trim()) || item.onUse.effects.length > 0;
}
/** Modificadores das condições aplicadas pelo mestre + efeitos ativos da própria ficha. */
export function sheetModifiers(
  sheet: Pick<Sheet, "activeEffects">,
  applied: Pick<AppliedCondition, "snapshot">[],
) {
  return conditionModifiers([
    ...applied,
    ...sheet.activeEffects.map((effect) => ({
      snapshot: { name: effect.name, description: "", effects: effect.effects },
    })),
  ]);
}
export function describeOnUse(onUse: OnUse) {
  const names = { life: "PV", sanity: "SAN", effort: "PE" } as const;
  const parts = [
    onUse.resource && onUse.amount
      ? `${onUse.temporary ? "+" : "Recupera "}${onUse.amount} ${names[onUse.resource]}${onUse.temporary ? " temporários" : ""}`
      : "",
    onUse.effects.length
      ? `${onUse.effects.map(describeEffect).join(", ")}${onUse.duration ? ` por ${onUse.duration}` : ""}`
      : "",
  ];
  return parts.filter(Boolean).join(" · ");
}
/** Aplica o "ao usar" de um item numa ficha (o valor dos dados já rolado). */
export function applyOnUse(
  sheet: Sheet,
  item: Pick<Item, "name" | "onUse">,
  amount: number,
): Sheet {
  const next: Sheet = { ...sheet };
  const key = item.onUse.resource;
  if (key && amount > 0) {
    if (item.onUse.temporary)
      next.tempPoints = {
        ...sheet.tempPoints,
        [key]: Math.min(999, sheet.tempPoints[key] + amount),
      };
    else {
      const resource = sheet.resources[key];
      next.resources = {
        ...sheet.resources,
        [key]: { ...resource, current: Math.min(resource.max, resource.current + amount) },
      };
    }
  }
  if (item.onUse.effects.length)
    next.activeEffects = [
      ...sheet.activeEffects,
      {
        id: crypto.randomUUID(),
        name: item.name,
        kind: "temporario" as const,
        upkeep: 0,
        effects: item.onUse.effects,
        duration: item.onUse.duration,
        source: "item",
      },
    ].slice(-30);
  return next;
}

// ---------- Melhorias, dano secundário e proficiência ----------
const rangeSteps = ["Curto", "Médio", "Longo", "Extremo"];
const gripSteps = ["leve", "uma", "duas"] as const;
/** Um passo de dano em cada grupo de dados: d4→d6→d8→d10→d12→3d6 (por dado). */
export function stepDamage(expression: string, steps: number) {
  let out = expression;
  for (let i = 0; i < steps; i++)
    out = out.replace(/(\d*)d(\d+)/gi, (_, count: string, sides: string) => {
      const n = count ? Number(count) : 1;
      const d = Number(sides);
      if (d < 4) return `${n}d4`;
      if (d < 12) return `${n}d${d + 2}`;
      if (d === 12) return `${n * 3}d6`;
      return `${n}d${d}`;
    });
  return out;
}
/** Mais dados do mesmo tipo no primeiro grupo (2d6 → 3d6). */
export function addDamageDice(expression: string, extra: number) {
  if (!extra) return expression;
  return expression.replace(/(\d*)d(\d+)/i, (_, count: string, sides: string) => {
    const n = (count ? Number(count) : 1) + extra;
    return `${Math.min(99, n)}d${sides}`;
  });
}
/** Soma dos efeitos de todas as melhorias do item. */
export function modificationTotals(item: Pick<Item, "modifications">): ModEffects {
  const total: ModEffects = modEffectsSchema.parse({});
  for (const mod of item.modifications ?? [])
    for (const key of Object.keys(total) as (keyof ModEffects)[])
      total[key] += mod.effects[key] ?? 0;
  return total;
}
/**
 * O item como ele fica com as melhorias: a ficha guarda os valores base e os efeitos
 * são aplicados aqui (remover a melhoria volta tudo ao que era).
 */
export function effectiveItem<T extends Item>(item: T): T {
  if (!item.modifications?.length) return item;
  const fx = modificationTotals(item);
  const rangeIndex = rangeSteps.indexOf(item.range);
  const gripIndex = item.grip ? gripSteps.indexOf(item.grip) : -1;
  const expression = item.expression
    ? (() => {
        const dice = addDamageDice(stepDamage(item.expression, fx.damageStep), fx.damageDice);
        return fx.damage ? `${dice}${fx.damage > 0 ? "+" : ""}${fx.damage}` : dice;
      })()
    : item.expression;
  return {
    ...item,
    expression,
    testBonus: Math.max(-99, Math.min(99, item.testBonus + fx.attack)),
    threat: Math.max(2, item.threat - fx.threat),
    multiplier: Math.min(10, item.multiplier + fx.multiplier),
    weight: Math.max(0, Math.round((item.weight + fx.slots) * 10) / 10),
    defenseBonus: item.defenseBonus + fx.defense,
    category: Math.min(4, item.category + item.modifications.length),
    range:
      fx.range && rangeIndex >= 0
        ? (rangeSteps[Math.min(rangeSteps.length - 1, rangeIndex + fx.range)] ?? item.range)
        : item.range,
    grip:
      fx.grip && gripIndex >= 0
        ? (gripSteps[Math.max(0, gripIndex - fx.grip)] ?? item.grip)
        : item.grip,
  };
}
/** Dano secundário da arma (no crítico, só multiplica se marcado). */
export function secondaryDamage(raw: Item, critical = false) {
  if (!raw.secondaryDamage) return "";
  return critical && raw.secondaryCritical
    ? criticalDamage(raw.secondaryDamage, effectiveItem(raw).multiplier)
    : raw.secondaryDamage;
}
/**
 * Separa o resultado de uma rolagem "principal+secundário" nas duas partes.
 * O texto do rolador vem como "3d10+2+1d8: [4, 7, 9]+2+[3] = 25".
 */
export function splitDamageResult(main: string, output: string) {
  const terms = main.replace(/\s/g, "").match(/[+-]?[^+-]+/g) ?? [];
  const body = output.slice(output.indexOf(":") + 1, output.lastIndexOf("="));
  const tokens = body.replace(/\s/g, "").match(/[+-]?(\[[^\]]*\]|\d+)/g) ?? [];
  const value = (token: string) => {
    const sign = token.startsWith("-") ? -1 : 1;
    const raw = token.replace(/^[+-]/, "");
    if (!raw.startsWith("[")) return sign * Number(raw);
    return (
      sign *
      raw
        .slice(1, -1)
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry && !/d$/.test(entry))
        .reduce((sum, entry) => sum + (Number.parseInt(entry, 10) || 0), 0)
    );
  };
  if (tokens.length <= terms.length) return null;
  const first = tokens.slice(0, terms.length).reduce((sum, token) => sum + value(token), 0);
  const second = tokens.slice(terms.length).reduce((sum, token) => sum + value(token), 0);
  return { main: first, secondary: second };
}
/** Proficiências que cada classe dá (livro; Devoto pelo homebrew). */
export const classProficiencies: Record<string, string[]> = {
  Combatente: ["simples", "taticas", "leves"],
  Especialista: ["simples", "leves"],
  Ocultista: ["simples"],
  Devoto: ["simples", "taticas"],
};
export function agentProficiencies(sheet: Pick<Sheet, "proficiencyList" | "className">) {
  return sheet.proficiencyList ?? classProficiencies[sheet.className] ?? ["simples"];
}
/** Sem proficiência na arma: −2 dados (–OO) no ataque. */
export function lacksProficiency(sheet: Pick<Sheet, "proficiencyList" | "className">, item: Item) {
  return !!item.proficiency && !agentProficiencies(sheet).includes(item.proficiency);
}
/** Perícia e atributo padrão para cada tipo de arma. */
export function weaponTypeDefaults(type: WeaponType): Partial<Item> {
  if (type === "corpo")
    return { testAttribute: "FOR", attackSkill: "Luta", strengthDamage: "auto" };
  if (type === "arremesso")
    return { testAttribute: "AGI", attackSkill: "Pontaria", strengthDamage: "sim" };
  return { testAttribute: "AGI", attackSkill: "Pontaria", strengthDamage: "nao" };
}
/** Resumo curto do dano: "3d10 Balístico + 1d8 Conhecimento". */
export function damageSummary(raw: Item) {
  const item = effectiveItem(raw);
  const main = item.expression
    ? `${item.expression}${item.damageType ? ` ${item.damageType}` : ""}`
    : "";
  const second = item.secondaryDamage
    ? `${item.secondaryDamage}${item.secondaryType ? ` ${item.secondaryType}` : ""}`
    : "";
  return [main, second].filter(Boolean).join(" + ");
}
