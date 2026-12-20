import type { Item, ModEffects, Modification } from "../game";
import { homebrewModifications } from "./equipment-homebrew";

/** A que tipo de item a melhoria serve. */
export type ModTarget = "cac" | "fogo" | "disparo" | "arma" | "municao" | "protecao" | "acessorio";

export type CatalogModification = {
  key: string;
  name: string;
  targets: ModTarget[];
  description: string;
  effects: Partial<ModEffects>;
  /** Quantas vezes pode ir no mesmo item (padrão 1). */
  max?: number;
};

/**
 * Melhorias do homebrew "Ordem Símia v0.6" (o homebrew substitui as do livro com o mesmo nome).
 * Os efeitos numéricos entram sozinhos no item; o resto fica no texto.
 */
const meta: Record<string, Omit<CatalogModification, "key" | "name" | "description">> = {
  "Arma · Alongada": { targets: ["cac"], effects: {} },
  "Arma · Adaptada": { targets: ["arma"], effects: { grip: 1 } },
  "Arma · Ágil": { targets: ["cac"], effects: {} },
  "Arma · Acorrentada": { targets: ["cac"], effects: {} },
  "Arma · Calibre Grosso": { targets: ["fogo"], effects: { damageDice: 1 } },
  "Arma · Certeira": { targets: ["cac", "disparo"], effects: { attack: 5 } },
  "Arma · Cano alongado": { targets: ["fogo"], effects: { attack: 5 } },
  "Arma · Cano Serrado": { targets: ["fogo"], effects: {} },
  "Arma · Compensador": { targets: ["fogo"], effects: {} },
  "Arma · Cruel": { targets: ["arma"], effects: { damageStep: 1 }, max: 2 },
  "Arma · Carregador Rápido": { targets: ["fogo", "disparo"], effects: {} },
  "Arma · Discreta": { targets: ["arma"], effects: { slots: -1 } },
  "Arma · Dizimadora": { targets: ["cac"], effects: { multiplier: 1 } },
  "Arma · Divergente": { targets: ["disparo"], effects: {} },
  "Arma · Empunhadura Especial": { targets: ["arma"], effects: { attackDice: 1 } },
  "Arma · Elétrica": { targets: ["arma"], effects: {} },
  "Arma · Esmagadora": { targets: ["cac"], effects: {} },
  "Arma · Ferrolho Automático": { targets: ["fogo"], effects: {} },
  "Arma · Lâmina Dentada": { targets: ["cac"], effects: {} },
  "Arma · Lanterna Embutida": { targets: ["fogo"], effects: {} },
  "Arma · Mira Laser": { targets: ["fogo"], effects: { threat: 2 } },
  "Arma · Mira Telescópica": { targets: ["fogo", "disparo"], effects: { range: 1 } },
  "Arma · Perigosa": { targets: ["cac", "disparo"], effects: { threat: 2 } },
  "Arma · Pente Alongado": { targets: ["fogo"], effects: {} },
  "Arma · Perfurante": { targets: ["arma"], effects: {}, max: 2 },
  "Arma · Pesada": { targets: ["cac"], effects: {} },
  "Arma · Reconfortante": { targets: ["arma"], effects: {} },
  "Arma · Silenciador": { targets: ["fogo"], effects: {} },
  "Arma · Superior": { targets: ["arma"], effects: { damageDice: 1 } },
  "Arma · Tática": { targets: ["arma"], effects: {} },
  "Arma · Visão de Calor": { targets: ["fogo", "disparo"], effects: {} },
  "Proteção · Reforçada": { targets: ["protecao"], effects: { defense: 2, slots: 1 } },
  "Proteção · Blindada": { targets: ["protecao"], effects: { slots: 1 } },
  "Proteção · Discreta": { targets: ["protecao"], effects: { slots: -1 } },
  "Acessório · Discreto": { targets: ["acessorio"], effects: { slots: -1 } },
};

/** Textos de acessórios refeitos (no PDF as duas colunas se misturam). */
const accessoryTexts: Record<string, string> = {
  "Acessório · Aprimorado":
    "O bônus em perícia que o acessório concede aumenta para +5. Se o item tiver função adicional, esta melhoria pode ser escolhida uma segunda vez para essa função.",
  "Acessório · Bateria Potente":
    "Para objetos elétricos: aumenta a eficiência e a duração. Em lanternas, celulares e notebooks, dobra a duração da bateria e o alcance da luz. Em um taser, dobra os usos, aumenta o dano para 1d8 e a DT para resistir em +5. Pode afetar outros objetos, a critério do mestre.",
  "Acessório · Discreto":
    "O item é miniaturizado ou disfarçado de outro objeto inócuo (como um relógio). Ocupa 1 espaço a menos, dá +5 em testes de Crime para ocultá-lo e permite o teste mesmo sem treino na perícia.",
  "Acessório · Função Adicional":
    "O acessório dá +2 em uma perícia adicional à sua escolha, sujeita à aprovação do mestre.",
  "Acessório · Instrumental":
    "O acessório pode ser usado como um kit de perícia específico (escolhido ao aplicar a melhoria) 1 vez por cena.",
};

/** Sobras de diagramação do PDF que ficaram no meio do texto. */
function clean(text: string) {
  return text
    .replace(/\s(?:MODIFICAÇÕES|DE PROTEÇÕES|DE ACESSÓRIOS)(?=\s|$)/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function targetsOf(key: string): ModTarget[] {
  if (key.startsWith("Munição")) return ["municao"];
  if (key.startsWith("Proteção")) return ["protecao"];
  if (key.startsWith("Acessório")) return ["acessorio"];
  return ["arma"];
}

export const modificationCatalog: CatalogModification[] = Object.entries(homebrewModifications)
  // "Flecha modificada" é só o título da lista de flechas especiais.
  .filter(([key]) => key !== "Munição · Flecha modificada")
  .map(([key, text]) => {
    const info = meta[key];
    return {
      key,
      name: key.split(" · ")[1] ?? key,
      targets: info?.targets ?? targetsOf(key),
      description: clean(accessoryTexts[key] ?? text),
      effects: info?.effects ?? {},
      ...(info?.max ? { max: info.max } : {}),
    };
  });

/** Para onde vai a melhoria neste item (arma por tipo, munição, proteção ou acessório). */
export function modTargetsFor(
  item: Pick<Item, "kind" | "weaponType" | "section" | "defenseBonus" | "itemType">,
  section: string,
): ModTarget[] {
  if (item.kind === "combate") {
    if (item.weaponType === "fogo") return ["arma", "fogo"];
    if (item.weaponType === "disparo") return ["arma", "disparo"];
    if (item.weaponType === "corpo" || item.weaponType === "arremesso") return ["arma", "cac"];
    return ["arma", "cac", "fogo", "disparo"];
  }
  if (section === "municao") return ["municao"];
  if (section === "protecao") return ["protecao"];
  return ["acessorio"];
}

/** Texto curto dos efeitos automáticos, para o card da melhoria. */
export function describeEffects(effects: Partial<ModEffects>) {
  const parts: string[] = [];
  const signed = (value: number) => `${value > 0 ? "+" : ""}${value}`;
  if (effects.attack) parts.push(`${signed(effects.attack)} no ataque`);
  if (effects.attackDice) parts.push(`${signed(effects.attackDice)}d20 no ataque`);
  if (effects.damageDice) parts.push(`+${effects.damageDice} dado de dano`);
  if (effects.damageStep) parts.push(`+${effects.damageStep} passo de dano`);
  if (effects.damage) parts.push(`${signed(effects.damage)} de dano`);
  if (effects.threat) parts.push(`+${effects.threat} margem de ameaça`);
  if (effects.multiplier) parts.push(`+${effects.multiplier} multiplicador`);
  if (effects.defense) parts.push(`${signed(effects.defense)} Defesa`);
  if (effects.range) parts.push(`+${effects.range} alcance`);
  if (effects.grip) parts.push(`empunhadura −${effects.grip}`);
  if (effects.slots)
    parts.push(`${signed(effects.slots)} espaço${Math.abs(effects.slots) > 1 ? "s" : ""}`);
  return parts.join(" · ");
}

export function toModification(entry: CatalogModification): Modification {
  return {
    id: crypto.randomUUID(),
    name: entry.name,
    description: entry.description,
    effects: {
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
      ...entry.effects,
    },
  };
}
