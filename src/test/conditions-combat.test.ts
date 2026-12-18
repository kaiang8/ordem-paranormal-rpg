import { describe, expect, it } from "vitest";
import {
  attributeExpression,
  conditionDice,
  conditionModifiers,
  conditionTestBonus,
  creatureDataSchema,
  describeEffect,
  initiativeOrder,
} from "@/lib/game";

describe("condições", () => {
  it("soma os efeitos de todas as condições aplicadas", () => {
    const mods = conditionModifiers([
      {
        snapshot: {
          name: "A",
          description: "",
          effects: [{ type: "dados", target: "todos", value: -1 }],
        },
      },
      {
        snapshot: {
          name: "B",
          description: "",
          effects: [
            { type: "dados", target: "AGI", value: -1 },
            { type: "defesa", target: "", value: -5 },
            { type: "pericia", target: "Reflexos", value: -5 },
            { type: "testes", target: "", value: 2 },
            { type: "deslocamento", target: "", value: -3 },
          ],
        },
      },
    ]);
    expect(conditionDice(mods, "AGI")).toBe(-2);
    expect(conditionDice(mods, "FOR")).toBe(-1);
    expect(mods.defense).toBe(-5);
    expect(mods.movement).toBe(-3);
    expect(conditionTestBonus(mods, "Reflexos")).toBe(-3);
    expect(conditionTestBonus(mods)).toBe(2);
    expect(describeEffect({ type: "dados", target: "todos", value: -1 })).toBe(
      "-1d20 em todos os testes",
    );
  });
  it("rola mais dados e fica com o pior quando o atributo cai a 0 ou menos", () => {
    expect(attributeExpression(3, 5)).toBe("3d20kh1+5");
    expect(attributeExpression(0)).toBe("2d20kl1+0");
    expect(attributeExpression(-1, 2)).toBe("3d20kl1+2");
  });
});

describe("combate", () => {
  it("ordena por iniciativa, mantendo a ordem de entrada no empate", () => {
    const order = initiativeOrder([
      { id: "a", initiative: 10, position: 0 },
      { id: "b", initiative: 15, position: 1 },
      { id: "c", initiative: 10, position: 2 },
    ]);
    expect(order.map((entry) => entry.id)).toEqual(["b", "a", "c"]);
  });
  it("cria uma ficha de criatura completa a partir do vazio", () => {
    const data = creatureDataSchema.parse({});
    expect(data.life).toBe(10);
    expect(data.attributes.AGI).toBe(1);
    expect(data.attacks).toEqual([]);
  });
});
