import { describe, expect, it } from "vitest";
import {
  blankItem,
  damageSummary,
  effectiveItem,
  itemsPerCategory,
  lacksProficiency,
  newSheet,
  secondaryDamage,
  splitDamageResult,
  stepDamage,
  weaponDamage,
  sheetSchema,
} from "@/lib/game";
import { modificationCatalog, modTargetsFor, toModification } from "@/lib/catalog/modifications";
import { equipmentEntries } from "@/components/game/book-entries";
import { rollDice } from "@/lib/dice";

const mod = (name: string) => {
  const entry = modificationCatalog.find((m) => m.name === name);
  if (!entry) throw new Error(`sem ${name}`);
  return toModification(entry);
};

describe("armas", () => {
  it("passo de dano segue d4→d6→…→d12→3d6", () => {
    expect(stepDamage("1d6", 1)).toBe("1d8");
    expect(stepDamage("2d12", 1)).toBe("6d6");
    expect(stepDamage("1d4+2", 2)).toBe("1d8+2");
  });

  it("melhorias mudam o item sem gravar por cima dos valores base", () => {
    const base = blankItem("combate", {
      name: "Fuzil",
      expression: "2d10",
      threat: 19,
      multiplier: 3,
      category: 2,
      weight: 2,
      weaponType: "fogo",
      modifications: [
        mod("Calibre Grosso"),
        mod("Mira Laser"),
        mod("Cano alongado"),
        mod("Discreta"),
      ],
    });
    const e = effectiveItem(base);
    expect(e.expression).toBe("3d10");
    expect(e.threat).toBe(17);
    expect(e.testBonus).toBe(5);
    expect(e.weight).toBe(1);
    expect(e.category).toBe(4);
    expect(base.expression).toBe("2d10");
    const sheet = { ...newSheet(), items: [base] };
    expect(itemsPerCategory(sheet)).toEqual([0, 0, 0, 1]);
  });

  it("dano secundário rola junto e é separado no resultado", () => {
    const weapon = blankItem("combate", {
      expression: "3d10",
      damageType: "Balístico",
      secondaryDamage: "1d8",
      secondaryType: "Conhecimento",
      multiplier: 3,
      strengthDamage: "nao",
    });
    expect(damageSummary(weapon)).toBe("3d10 Balístico + 1d8 Conhecimento");
    expect(secondaryDamage(weapon, true)).toBe("1d8");
    expect(secondaryDamage({ ...weapon, secondaryCritical: true }, true)).toBe("3d8");
    const main = weaponDamage(newSheet(), weapon);
    const result = rollDice(`${main}+${secondaryDamage(weapon)}`);
    const parts = splitDamageResult(main, result.output);
    expect(parts).not.toBeNull();
    expect((parts?.main ?? 0) + (parts?.secondary ?? 0)).toBe(result.total);
    expect(parts?.secondary).toBeGreaterThanOrEqual(1);
    expect(parts?.secondary).toBeLessThanOrEqual(8);
  });

  it("separa também com bônus de Força no principal", () => {
    const parts = splitDamageResult("1d8+3", "1d8+3+1d6: [5]+3+[2] = 10");
    expect(parts).toEqual({ main: 8, secondary: 2 });
  });

  it("proficiência vem da classe e pode ser trocada", () => {
    const sheet = { ...newSheet(), className: "Ocultista" };
    const tactic = blankItem("combate", { proficiency: "taticas" });
    expect(lacksProficiency(sheet, tactic)).toBe(true);
    expect(lacksProficiency({ ...sheet, className: "Combatente" }, tactic)).toBe(false);
    expect(lacksProficiency({ ...sheet, proficiencyList: ["simples", "taticas"] }, tactic)).toBe(
      false,
    );
  });

  it("armas do catálogo já vêm com tipo, proficiência e empunhadura", () => {
    const entries = equipmentEntries("combate");
    const pistol = entries.find((e) => e.name === "Pistola");
    expect(pistol?.item).toMatchObject({
      proficiency: "simples",
      weaponType: "fogo",
      grip: "leve",
    });
    const macuahuitl = entries.find((e) => e.name === "Macuahuitl");
    expect(macuahuitl?.item).toMatchObject({ secondaryDamage: "1d4", secondaryType: "Corte" });
    const missing = entries.filter((e) => !e.item.weaponType).map((e) => e.name);
    expect(missing).toEqual([]);
  });

  it("melhorias aparecem só para o tipo certo de item", () => {
    const melee = modTargetsFor(blankItem("combate", { weaponType: "corpo" }), "");
    const names = modificationCatalog
      .filter((m) => m.targets.some((t) => melee.includes(t)))
      .map((m) => m.name);
    expect(names).toContain("Perigosa");
    expect(names).not.toContain("Mira Laser");
    expect(
      modificationCatalog.every((m) => !/MODIFICAÇÕES|DE ACESSÓRIOS/.test(m.description)),
    ).toBe(true);
  });

  it("fichas antigas ganham descrição em seções vazias", () => {
    const old = { ...newSheet() } as Record<string, unknown>;
    delete old["bio"];
    delete old["proficiencyList"];
    const parsed = sheetSchema.parse(old);
    expect(parsed.bio.history).toBe("");
    expect(parsed.proficiencyList).toBeNull();
  });
});
