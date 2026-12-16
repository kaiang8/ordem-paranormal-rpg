import { describe, it, expect } from "vitest";
import {
  attributeExpression,
  clampResource,
  canSeeRoll,
  newSheet,
  exportCharacter,
  decodeExport,
  exampleCharacter,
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
  it("preserva ritual e dano personalizados na exportação", () => {
    const c = exampleCharacter();
    c.sheet.items.push({
      id: "custom",
      name: "Ritual próprio",
      kind: "rituais",
      expression: "4d8+2",
      description: "Efeito do grupo",
      critical: "",
      testAttribute: "INT",
      testBonus: 0,
      cost: 3,
      quantity: 1,
      weight: 0,
    });
    const imported = decodeExport(exportCharacter(c));
    expect(imported.sheet.items.find((i) => i.id === "custom")?.expression).toBe("4d8+2");
    expect(imported.sheet.items.find((i) => i.id === "custom")?.cost).toBe(3);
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
