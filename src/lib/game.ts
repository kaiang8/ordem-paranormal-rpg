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
export const itemSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(120),
  kind: z.enum(["combate", "habilidades", "rituais", "inventario"]),
  expression: z.string().max(100),
  description: z.string().max(10000),
  critical: z.string().max(100),
  testAttribute: z.enum(attributes).default("AGI"),
  testBonus: integer.min(-99).max(99).default(0),
  cost: z.number().min(0).max(999),
  quantity: z.number().min(0).max(999),
  weight: z.number().min(0).max(999),
});
export const skillSchema = z.object({
  name: z.string(),
  attribute: z.enum(attributes),
  training: integer.min(0).max(99),
  bonus: integer.min(-99).max(99),
});
export const sheetSchema = z.object({
  player: z.string().max(120),
  origin: z.string().max(120),
  className: z.string().max(120),
  track: z.string().max(120),
  nex: integer.min(0).max(100),
  defense: integer.min(0).max(999),
  movement: z.number().min(0).max(999),
  portrait: z.string().max(500),
  notes: z.string().max(30000),
  attributes: z.object({
    AGI: integer.min(0).max(10),
    FOR: integer.min(0).max(10),
    INT: integer.min(0).max(10),
    PRE: integer.min(0).max(10),
    VIG: integer.min(0).max(10),
  }),
  resources: z.object({
    life: z.object({ current: integer.min(0).max(9999), max: integer.min(0).max(9999) }),
    sanity: z.object({ current: integer.min(0).max(9999), max: integer.min(0).max(9999) }),
    effort: z.object({ current: integer.min(0).max(9999), max: integer.min(0).max(9999) }),
  }),
  skills: z.array(skillSchema).max(100),
  items: z.array(itemSchema).max(300),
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
export function newSheet(): Sheet {
  return {
    player: "",
    origin: "",
    className: "Especialista",
    track: "",
    nex: 5,
    defense: 10,
    movement: 9,
    portrait: "",
    notes: "",
    attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
    resources: {
      life: { current: 20, max: 20 },
      sanity: { current: 20, max: 20 },
      effort: { current: 10, max: 10 },
    },
    skills: skillDefaults.map(([name, attribute]) => ({ name, attribute, training: 0, bonus: 0 })),
    items: [],
  };
}
export function exampleCharacter(): Character {
  const sheet = newSheet();
  sheet.player = "Jogador";
  sheet.origin = "Investigador";
  sheet.className = "Especialista";
  sheet.track = "Infiltrador";
  sheet.nex = 35;
  sheet.attributes = { AGI: 3, FOR: 1, INT: 3, PRE: 2, VIG: 2 };
  sheet.resources = {
    life: { current: 38, max: 42 },
    sanity: { current: 35, max: 56 },
    effort: { current: 21, max: 28 },
  };
  sheet.defense = 18;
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
      expression: "2d6",
      critical: "19 / x3",
      testAttribute: "AGI",
      testBonus: 5,
      description: "Alcance curto · Balístico",
      cost: 0,
      quantity: 1,
      weight: 1,
    },
    {
      id: "sample-2",
      name: "Punhal",
      kind: "combate",
      expression: "1d4",
      critical: "x2",
      testAttribute: "FOR",
      testBonus: 0,
      description: "Corpo a corpo · Perfuração",
      cost: 0,
      quantity: 1,
      weight: 1,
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
    character: { name: character.name, sheet: { ...character.sheet, portrait: "" } },
  };
}
export function metadata(title: string, description: string, image?: string) {
  return {
    meta: [
      { title: `${title} — Limiar` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} — Limiar` },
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
