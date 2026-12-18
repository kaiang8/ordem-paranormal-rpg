import { describe, expect, it } from "vitest";
import {
  attackBonuses,
  blankItem,
  canPay,
  criticalDamage,
  criticalText,
  currentRank,
  creditLimit,
  defensiveReactions,
  itemLimits,
  itemSchema,
  itemsPerCategory,
  lifeState,
  newSheet,
  ritualDc,
  sanityState,
  totalResistances,
  versionCosts,
} from "@/lib/game";
import { criticalOf } from "@/lib/dice-plan";

describe("patente e categorias", () => {
  it("calcula a patente pelo prestígio e permite escolher outra", () => {
    const sheet = newSheet();
    expect(currentRank(sheet).name).toBe("Recruta");
    sheet.prestige = 55;
    expect(currentRank(sheet).name).toBe("Agente especial");
    expect(itemLimits(sheet)).toEqual([3, 2, 1, 0]);
    sheet.rank = "Oficial de operações";
    sheet.itemLimitBonus = [1, 0, 0, 0];
    expect(itemLimits(sheet)).toEqual([4, 3, 2, 1]);
    expect(creditLimit(sheet)).toBe("Alto");
    sheet.credit = "Baixo";
    expect(creditLimit(sheet)).toBe("Baixo");
  });
  it("conta itens por categoria, ignorando categoria 0, poderes e rituais", () => {
    const sheet = newSheet();
    sheet.items = [
      blankItem("combate", { category: 2 }),
      blankItem("inventario", { category: 1, quantity: 3 }),
      blankItem("inventario", { category: 0, quantity: 5 }),
      blankItem("rituais", { category: 4 }),
    ];
    expect(itemsPerCategory(sheet)).toEqual([3, 1, 0, 0]);
  });
});

describe("estados de PV e SAN", () => {
  it("marca machucado, morrendo, perturbado e enlouquecendo", () => {
    const sheet = newSheet();
    sheet.resources.life = { current: 10, max: 20 };
    sheet.resources.sanity = { current: 0, max: 20 };
    expect(lifeState(sheet)).toBe("machucado");
    expect(sanityState(sheet)).toBe("enlouquecendo");
    sheet.resources.life.current = 0;
    sheet.resources.sanity.current = 9;
    expect(lifeState(sheet)).toBe("morrendo");
    expect(sanityState(sheet)).toBe("perturbado");
    sheet.resources.life.current = 11;
    expect(lifeState(sheet)).toBeNull();
  });
});

describe("ataques", () => {
  it("multiplica só os dados no crítico", () => {
    expect(criticalDamage("2d6+3", 2)).toBe("4d6+3");
    expect(criticalDamage("1d8+1d6+2", 3)).toBe("3d8+3d6+2");
    expect(criticalDamage("d12", 2)).toBe("2d12");
  });
  it("lê o crítico antigo em texto", () => {
    const old = itemSchema.parse({
      id: "a",
      name: "Fuzil",
      kind: "combate",
      expression: "2d10",
      description: "",
      critical: "19 / x3",
      cost: 0,
      quantity: 1,
      weight: 2,
    });
    expect(old.threat).toBe(19);
    expect(old.multiplier).toBe(3);
    expect(criticalText(old)).toBe("19–20/x3");
  });
  it("soma o treino de Luta ou Pontaria e o bônus da arma", () => {
    const sheet = newSheet();
    sheet.skills = sheet.skills.map((skill) =>
      skill.name === "Pontaria" ? { ...skill, training: 10, bonus: 1 } : skill,
    );
    const pistol = blankItem("combate", { testAttribute: "AGI", testBonus: 2 });
    expect(attackBonuses(sheet, pistol).map((bonus) => bonus.value)).toEqual([10, 1, 2]);
    const knife = blankItem("combate", { testAttribute: "FOR" });
    expect(attackBonuses(sheet, knife)).toEqual([]);
  });
  it("considera a margem de ameaça na animação", () => {
    const die = (value: number) => ({ sides: 20, value, dropped: false });
    expect(criticalOf([die(19)])).toBeNull();
    expect(criticalOf([die(19)], 19)).toBe("success");
    expect(criticalOf([die(1)], 19)).toBe("failure");
  });
});

describe("defesa e rituais", () => {
  it("soma resistências da ficha e dos equipamentos em uso", () => {
    const sheet = newSheet();
    sheet.resistances = { Balístico: 2 };
    sheet.items = [
      blankItem("inventario", {
        itemType: "equipment",
        equipped: true,
        resistances: { Balístico: 3, Corte: 1 },
      }),
      blankItem("inventario", { itemType: "equipment", resistances: { Fogo: 5 } }),
    ];
    expect(totalResistances(sheet)).toEqual({ Balístico: 5, Corte: 1 });
  });
  it("calcula Esquiva e Bloqueio pelos bônus de Reflexos e Fortitude", () => {
    const sheet = newSheet();
    sheet.defense = 14;
    sheet.skills = sheet.skills.map((skill) =>
      skill.name === "Reflexos" || skill.name === "Fortitude" ? { ...skill, training: 5 } : skill,
    );
    expect(defensiveReactions(sheet)).toMatchObject({ dodge: 19, block: 5, dodgeTrained: true });
  });
  it("calcula a DT dos rituais e o custo das versões", () => {
    const sheet = newSheet();
    sheet.nex = 35; // limite de PE 7
    sheet.attributes.PRE = 3;
    expect(ritualDc(sheet)).toBe(20);
    sheet.ritualDcBonus = 2;
    expect(ritualDc(sheet)).toBe(22);
    const ritual = blankItem("rituais", { cost: 3, discentCost: 3, trueCost: 7 });
    expect(versionCosts(ritual, "discente").effort).toBe(6);
    expect(versionCosts(ritual, "verdadeiro").effort).toBe(10);
    sheet.resources.effort.current = 8;
    expect(canPay(sheet, versionCosts(ritual, "discente"))).toBe(true);
    expect(canPay(sheet, versionCosts(ritual, "verdadeiro"))).toBe(false);
  });
});
