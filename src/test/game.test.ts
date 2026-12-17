import { describe, it, expect } from "vitest";
import {
  attributeExpression,
  clampResource,
  canSeeRoll,
  newSheet,
  exportCharacter,
  decodeExport,
  exampleCharacter,
  automaticMaximums,
  recalculateResources,
  effectiveAttribute,
  automaticDefense,
  applyAutomaticRules,
  consumeItem,
  canUseItem,
  isEquipment,
} from "@/lib/game";
import { rollDice, validateExpression } from "@/lib/dice";
describe("Regras da ficha", () => {
  it("mantém recursos entre zero e máximo", () => {
    expect(clampResource(-1, 42)).toBe(0);
    expect(clampResource(100, 42)).toBe(42);
  });
  it("usa o maior d20 para atributo positivo e menor para zero", () => {
    expect(attributeExpression(3, 5)).toBe("3d20kh1+5");
    expect(attributeExpression(0, -2)).toBe("2d20kl1-2");
  });
  it("calcula os recursos do Combatente pela classe, NEX e atributos base", () => {
    const sheet = { ...newSheet(), className: "Combatente", nex: 35 };
    sheet.attributes.VIG = 2;
    sheet.attributes.PRE = 1;
    expect(automaticMaximums(sheet)).toEqual({ life: 58, sanity: 30, effort: 21 });
  });
  it("calcula os recursos do Especialista no NEX inicial", () => {
    const sheet = newSheet();
    expect(automaticMaximums(sheet)).toEqual({ life: 17, sanity: 16, effort: 4 });
  });
  it("calcula os recursos do Ocultista em NEX avançado", () => {
    const sheet = { ...newSheet(), className: "Ocultista", nex: 50 };
    sheet.attributes.VIG = 1;
    sheet.attributes.PRE = 2;
    expect(automaticMaximums(sheet)).toEqual({ life: 40, sanity: 65, effort: 60 });
  });
  it("preserva o dano e o PE gasto ao atualizar os máximos", () => {
    const sheet = newSheet();
    sheet.resources.life.current = 12;
    sheet.resources.effort.current = 2;
    sheet.nex = 10;
    const resources = recalculateResources(sheet);
    expect(resources.life).toEqual({ current: 16, max: 21 });
    expect(resources.effort).toEqual({ current: 6, max: 8 });
  });
  it("aplica bônus temporários sem modificar o atributo base", () => {
    const sheet = newSheet();
    sheet.temporaryAttributes.FOR = 1;
    expect(effectiveAttribute(sheet, "FOR")).toBe(2);
    expect(sheet.attributes.FOR).toBe(1);
    expect(attributeExpression(effectiveAttribute(sheet, "FOR"))).toBe("2d20kh1+0");
    sheet.temporaryAttributes.FOR = -10;
    expect(effectiveAttribute(sheet, "FOR")).toBe(0);
  });
  it("calcula defesa com Agilidade efetiva, equipamento em uso e bônus", () => {
    const sheet = newSheet();
    const weapon = exampleCharacter().sheet.items[0];
    if (!weapon) throw new Error("Equipamento ausente");
    sheet.items = [
      {
        ...weapon,
        id: "armor",
        name: "Colete leve",
        kind: "inventario",
        itemType: "equipment",
        equipped: true,
        defenseBonus: 3,
      },
    ];
    sheet.defenseBonus = 2;
    sheet.temporaryAttributes.AGI = 1;
    expect(automaticDefense(sheet)).toBe(17);
    expect(applyAutomaticRules({ ...sheet, defense: 0 }).defense).toBe(17);
    sheet.items = sheet.items.map((item) => ({ ...item, equipped: false }));
    expect(automaticDefense(sheet)).toBe(14);
  });
  it("não permite consumível ou item comum no painel de equipamentos", () => {
    const weapon = exampleCharacter().sheet.items[0];
    if (!weapon) throw new Error("Equipamento ausente");
    expect(isEquipment({ ...weapon, itemType: "consumable" })).toBe(false);
    expect(isEquipment({ ...weapon, itemType: "common" })).toBe(false);
    expect(isEquipment({ ...weapon, itemType: "equipment" })).toBe(true);
  });
  it("desconta PV, SAN e PE ao usar um ritual sem consumir unidades", () => {
    const sheet = newSheet();
    const weapon = exampleCharacter().sheet.items[0];
    if (!weapon) throw new Error("Item ausente");
    const ritual = {
      ...weapon,
      id: "ritual-cost",
      kind: "rituais" as const,
      itemType: "common" as const,
      equipped: false,
      cost: 3,
      sanityCost: 2,
      lifeCost: 1,
    };
    sheet.items = [ritual];
    const used = consumeItem(sheet, ritual.id);
    expect(used.resources.life.current).toBe(16);
    expect(used.resources.sanity.current).toBe(14);
    expect(used.resources.effort.current).toBe(1);
    expect(used.items[0]?.quantity).toBe(ritual.quantity);
    expect(canUseItem(used, ritual)).toBe(false);
  });
  it("consome uma unidade e bloqueia consumível esgotado", () => {
    const sheet = newSheet();
    const weapon = exampleCharacter().sheet.items[0];
    if (!weapon) throw new Error("Item ausente");
    const consumable = {
      ...weapon,
      id: "medkit",
      kind: "inventario" as const,
      itemType: "consumable" as const,
      equipped: false,
      cost: 1,
      sanityCost: 0,
      lifeCost: 0,
      quantity: 2,
    };
    sheet.items = [consumable];
    const used = consumeItem(sheet, consumable.id);
    expect(used.items[0]?.quantity).toBe(1);
    expect(used.resources.effort.current).toBe(3);
    const empty = { ...consumable, quantity: 0 };
    expect(canUseItem(used, empty)).toBe(false);
  });
  it("preserva o modo de cálculo e os bônus temporários na exportação", () => {
    const c = exampleCharacter();
    c.sheet.autoResources = true;
    c.sheet.temporaryAttributes.FOR = 2;
    const imported = decodeExport(exportCharacter(c));
    expect(imported.sheet.autoResources).toBe(true);
    expect(imported.sheet.temporaryAttributes.FOR).toBe(2);
    expect(imported.sheet.attributes.FOR).toBe(c.sheet.attributes.FOR);
  });
  it("preserva ritual e dano personalizados na exportação", () => {
    const c = exampleCharacter();
    c.sheet.items.push({
      id: "custom",
      name: "Ritual próprio",
      kind: "rituais",
      itemType: "common",
      equipped: false,
      expression: "4d8+2",
      description: "Efeito do grupo",
      critical: "",
      testAttribute: "INT",
      testBonus: 0,
      defenseBonus: 0,
      cost: 3,
      sanityCost: 2,
      lifeCost: 1,
      quantity: 1,
      weight: 0,
      image: "",
      attachments: [],
      secret: false,
      newFrom: "",
    });
    const imported = decodeExport(exportCharacter(c));
    expect(imported.sheet.items.find((i) => i.id === "custom")?.expression).toBe("4d8+2");
    expect(imported.sheet.items.find((i) => i.id === "custom")?.cost).toBe(3);
    expect(imported.sheet.items.find((i) => i.id === "custom")?.sanityCost).toBe(2);
    expect(imported.sheet.items.find((i) => i.id === "custom")?.lifeCost).toBe(1);
  });
  it("permite modificar o teste de um ataque", () => {
    const c = exampleCharacter();
    const first = c.sheet.items[0];
    if (!first) throw new Error("Ataque ausente");
    first.testAttribute = "FOR";
    first.testBonus = 7;
    expect(attributeExpression(c.sheet.attributes[first.testAttribute], first.testBonus)).toBe(
      "1d20kh1+7",
    );
  });
  it("rejeita formatos externos desconhecidos sem reinterpretar dados", () => {
    expect(() => decodeExport({ name: "Personagem C.R.I.S." })).toThrow();
  });
  it("sempre deixa o mestre ver rolagem privada na campanha", () => {
    expect(
      canSeeRoll(
        { owner_id: "player", campaign_id: "campaign", audience: "private" },
        "master",
        "master",
        true,
      ),
    ).toBe(true);
  });
  it("oculta rolagem privada de outro jogador", () => {
    expect(
      canSeeRoll(
        { owner_id: "player", campaign_id: "campaign", audience: "private" },
        "other",
        "master",
        true,
      ),
    ).toBe(false);
  });
  it("deixa todos os participantes verem uma rolagem compartilhada", () => {
    expect(
      canSeeRoll(
        { owner_id: "player", campaign_id: "campaign", audience: "all" },
        "other",
        "master",
        true,
      ),
    ).toBe(true);
  });
  it("não dá acesso a pessoas fora da campanha", () => {
    expect(
      canSeeRoll(
        { owner_id: "player", campaign_id: "campaign", audience: "all" },
        "outsider",
        "master",
        false,
      ),
    ).toBe(false);
  });
  it("rolagem independente não recebe mestre", () => {
    expect(
      canSeeRoll(
        { owner_id: "player", campaign_id: null, audience: "private" },
        "master",
        "master",
        true,
      ),
    ).toBe(false);
  });
  it("valida expressões sem executar código e respeita o intervalo dos dados", () => {
    expect(() => validateExpression("alert(1)")).toThrow();
    expect(() => validateExpression("100d6")).toThrow();
    const result = rollDice("2d6+3");
    expect(result.total).toBeGreaterThanOrEqual(5);
    expect(result.total).toBeLessThanOrEqual(15);
  });
});
