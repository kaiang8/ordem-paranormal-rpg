import { describe, it, expect } from "vitest";
import {
  newSheet,
  mergeOwnerSheet,
  applyAutomaticRules,
  carryCapacity,
  carriedLoad,
  effortLimitPerTurn,
  nexLevel,
  trainingLabel,
  isDefaultSkill,
  type Sheet,
} from "@/lib/game";
function combatente(): Sheet {
  return applyAutomaticRules({ ...newSheet(), className: "Combatente", autoResources: true });
}
describe("Salvamento sem apagar ajustes do mestre", () => {
  it("mantém o PV ajustado pelo mestre quando o dono só editou outros campos", () => {
    const base = combatente();
    const stored = { ...base.resources, life: { ...base.resources.life, current: 5 } };
    const incoming = { ...base, notes: "Anotação nova" };
    const merged = mergeOwnerSheet(incoming, base, { ...base, resources: stored });
    expect(merged.resources.life.current).toBe(5);
    expect(merged.notes).toBe("Anotação nova");
  });
  it("usa o valor do dono quando ele mesmo alterou aquele recurso", () => {
    const base = combatente();
    const stored = { ...base.resources, life: { ...base.resources.life, current: 5 } };
    const incoming = {
      ...base,
      resources: { ...base.resources, effort: { ...base.resources.effort, current: 0 } },
    };
    const merged = mergeOwnerSheet(incoming, base, { ...base, resources: stored });
    expect(merged.resources.effort.current).toBe(0);
    expect(merged.resources.life.current).toBe(5);
  });
  it("preserva o dano do mestre quando o dono sobe Vigor no modo automático", () => {
    const base = combatente();
    const max = base.resources.life.max;
    const stored = { ...base.resources, life: { max, current: max - 10 } };
    const incoming = applyAutomaticRules({
      ...base,
      attributes: { ...base.attributes, VIG: base.attributes.VIG + 1 },
    });
    const merged = mergeOwnerSheet(incoming, base, { ...base, resources: stored });
    expect(merged.resources.life.max).toBe(incoming.resources.life.max);
    expect(merged.resources.life.current).toBe(incoming.resources.life.max - 10);
  });
  it("no modo manual, mantém o valor do banco quando o dono não mexeu", () => {
    const base = { ...combatente(), autoResources: false };
    const stored = { ...base.resources, sanity: { max: 30, current: 3 } };
    const merged = mergeOwnerSheet({ ...base, track: "Aniquilador" }, base, {
      ...base,
      resources: stored,
    });
    expect(merged.resources.sanity).toEqual({ max: 30, current: 3 });
  });
});
describe("Regras do livro", () => {
  it("limite de PE por turno acompanha o NEX", () => {
    expect(effortLimitPerTurn({ nex: 5 })).toBe(1);
    expect(effortLimitPerTurn({ nex: 35 })).toBe(7);
    expect(effortLimitPerTurn({ nex: 99 })).toBe(20);
    expect(nexLevel(0)).toBe(1);
  });
  it("capacidade de carga é 5 por Força, ou 2 com Força 0", () => {
    const sheet = newSheet();
    expect(carryCapacity({ ...sheet, attributes: { ...sheet.attributes, FOR: 3 } })).toBe(15);
    expect(carryCapacity({ ...sheet, attributes: { ...sheet.attributes, FOR: 0 } })).toBe(2);
    expect(
      carryCapacity({
        ...sheet,
        attributes: { ...sheet.attributes, FOR: 1 },
        temporaryAttributes: { ...sheet.temporaryAttributes, FOR: 1 },
      }),
    ).toBe(10);
  });
  it("soma espaços de armas e inventário, ignorando poderes e rituais", () => {
    const sheet = newSheet();
    const item = (kind: Sheet["items"][number]["kind"], weight: number, quantity: number) => ({
      id: `${kind}-${weight}-${quantity}`,
      name: kind,
      kind,
      itemType: "common" as const,
      equipped: false,
      expression: "",
      description: "",
      critical: "",
      testAttribute: "AGI" as const,
      testBonus: 0,
      defenseBonus: 0,
      cost: 0,
      sanityCost: 0,
      lifeCost: 0,
      quantity,
      weight,
      image: "",
      attachments: [],
      secret: false,
      newFrom: "",
    });
    expect(
      carriedLoad({
        items: [item("combate", 2, 1), item("inventario", 1, 3), item("rituais", 5, 1)],
      }),
    ).toBe(5);
    expect(sheet.items).toEqual([]);
  });
  it("nomeia os graus de treinamento", () => {
    expect(trainingLabel(0)).toBe("Destreinado");
    expect(trainingLabel(5)).toBe("Treinado");
    expect(trainingLabel(10)).toBe("Veterano");
    expect(trainingLabel(15)).toBe("Expert");
    expect(trainingLabel(3)).toContain("+3");
    expect(isDefaultSkill("Ocultismo")).toBe(true);
    expect(isDefaultSkill("Profissão (Advogado)")).toBe(false);
  });
});
describe("Atributo e bônus das perícias", () => {
  it("lista os bônus do teste na ordem da animação", async () => {
    const { skillRollBonuses, defaultSkillAttribute } = await import("@/lib/game");
    expect(skillRollBonuses({ training: 10, bonus: 2 })).toEqual([
      { label: "Veterano", value: 10 },
      { label: "Bônus", value: 2 },
    ]);
    expect(skillRollBonuses({ training: 0, bonus: 0 })).toEqual([]);
    expect(defaultSkillAttribute("Luta")).toBe("FOR");
    expect(defaultSkillAttribute("Profissão (Advogado)")).toBeNull();
  });
});
describe("Homebrew: Devoto e bônus", () => {
  it("calcula PV, PE e SAN do Devoto", async () => {
    const { automaticMaximums, newSheet } = await import("@/lib/game");
    const sheet = newSheet();
    const max = automaticMaximums({
      ...sheet,
      className: "Devoto",
      nex: 10,
      attributes: { ...sheet.attributes, VIG: 2, PRE: 3 },
    });
    // NEX 10% = nível 2: PV 14+2 + (3+2); PE 3+3 + (3+3); SAN 18 + 4
    expect(max).toEqual({ life: 21, effort: 12, sanity: 22 });
  });
  it("soma bônus de carga e de limite de PE", async () => {
    const { carryCapacity, effortLimitPerTurn, newSheet } = await import("@/lib/game");
    const sheet = newSheet();
    expect(
      carryCapacity({ ...sheet, attributes: { ...sheet.attributes, FOR: 2 }, carryBonus: 5 }),
    ).toBe(15);
    expect(effortLimitPerTurn({ nex: 35, effortLimitBonus: 3 })).toBe(10);
  });
});
describe("Junção de itens no salvamento", () => {
  const entry = (id: string, name = id) => ({ id, name });
  it("mantém item dado pelo mestre enquanto o dono editava outro", async () => {
    const { mergeById } = await import("@/lib/game");
    const base = [entry("a"), entry("b")];
    const incoming = [entry("a", "a editado"), entry("b")];
    const stored = [entry("a"), entry("b"), entry("presente")];
    expect(mergeById(base, incoming, stored).map((x) => x.name)).toEqual([
      "a editado",
      "b",
      "presente",
    ]);
  });
  it("respeita item removido pelo mestre e item apagado pelo dono", async () => {
    const { mergeById } = await import("@/lib/game");
    const base = [entry("a"), entry("b"), entry("c")];
    const incoming = [entry("a"), entry("b")]; // dono apagou c
    const stored = [entry("a"), entry("c")]; // mestre removeu b
    expect(mergeById(base, incoming, stored).map((x) => x.id)).toEqual(["a"]);
  });
  it("mantém item criado pelo dono e o novo valor vindo de fora", async () => {
    const { mergeById } = await import("@/lib/game");
    const base = [entry("a")];
    const incoming = [entry("a"), entry("novo")];
    const stored = [entry("a", "a mudado por troca")];
    expect(mergeById(base, incoming, stored).map((x) => x.name)).toEqual([
      "a mudado por troca",
      "novo",
    ]);
  });
});
