import { describe, expect, it } from "vitest";
import {
  blankItem,
  newSheet,
  skillDefaults,
  weaponDamage,
  conditionModifiers,
  conditionDice,
} from "@/lib/game";
import { validateExpression } from "@/lib/dice";
import { ritualCatalog } from "@/lib/catalog/rituals";
import {
  ammoCatalog,
  gearCatalog,
  protectionCatalog,
  weaponCatalog,
} from "@/lib/catalog/equipment";
import { origins } from "@/lib/catalog/origins";
import { classCatalogs } from "@/lib/catalog/classes";
import { officialConditions } from "@/lib/catalog/conditions";
import { equipmentEntries, powerEntries, ritualEntries } from "@/components/game/book-entries";

describe("catálogo do livro", () => {
  it("tem expressões de dados válidas em armas, itens e rituais", () => {
    for (const entry of [...weaponCatalog, ...gearCatalog])
      if (entry.item.expression)
        expect(() => validateExpression(entry.item.expression!)).not.toThrow();
    for (const ritual of ritualCatalog)
      if (ritual.expression) expect(() => validateExpression(ritual.expression)).not.toThrow();
  });
  it("cria itens válidos a partir de todas as entradas", () => {
    const sheet = newSheet();
    sheet.className = "Ocultista";
    sheet.nex = 50;
    const entries = [
      ...powerEntries(sheet, ""),
      ...ritualEntries(sheet),
      ...equipmentEntries("combate"),
      ...equipmentEntries("inventario"),
    ];
    expect(entries.length).toBeGreaterThan(250);
    for (const entry of entries) {
      const { kind, ...rest } = entry.item;
      expect(() => blankItem(kind, rest)).not.toThrow();
    }
  });
  it("tem 82 rituais, 69 origens, 4 classes com trilhas do homebrew e 34 condições", () => {
    expect(ritualCatalog).toHaveLength(82);
    expect(origins).toHaveLength(69);
    expect(classCatalogs.map((c) => c.tracks.length)).toEqual([11, 11, 9, 7]);
    expect(officialConditions).toHaveLength(34);
    expect(protectionCatalog).toHaveLength(3);
    expect(ammoCatalog).toHaveLength(6);
  });
  it("usa nomes de perícias que existem na ficha", () => {
    const names = new Set(skillDefaults.map(([name]) => name));
    for (const origin of origins)
      for (const skill of origin.skills) expect(names.has(skill)).toBe(true);
  });
  it("soma Força no corpo a corpo, Agilidade nas ágeis e nada nas de fogo", () => {
    const sheet = newSheet();
    sheet.attributes = { AGI: 3, FOR: 2, INT: 1, PRE: 1, VIG: 1 };
    const item = (name: string) => {
      const found = weaponCatalog.find((w) => w.name === name)!;
      const { kind, ...rest } = found.item;
      return blankItem(kind, rest);
    };
    expect(weaponDamage(sheet, item("Machado"))).toBe("1d8+2");
    expect(weaponDamage(sheet, item("Katana"))).toBe("1d10+3");
    expect(weaponDamage(sheet, item("Revólver"))).toBe("2d6");
    expect(weaponDamage(sheet, item("Revólver"), true)).toBe("6d6");
    expect(weaponDamage(sheet, item("Arco composto"))).toBe("1d10+2");
  });
  it("aplica as condições oficiais por perícia e ataque", () => {
    const cond = (name: string) => officialConditions.find((c) => c.name === name)!;
    const mods = conditionModifiers([
      { snapshot: cond("Ofuscado") },
      { snapshot: cond("Desprevenido") },
    ]);
    expect(conditionDice(mods, "PRE", "Percepção")).toBe(-1);
    expect(conditionDice(mods, "AGI", "Pontaria", true)).toBe(-1);
    expect(conditionDice(mods, "AGI", "Reflexos")).toBe(-1);
    expect(mods.defense).toBe(-5);
  });
});
