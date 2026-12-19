import { describe, expect, it } from "vitest";
import {
  applyOnUse,
  canPay,
  payCosts,
  blankItem,
  hasOnUse,
  isSustained,
  itemSection,
  mergeOwnerSheet,
  sheetModifiers,
  newSheet,
} from "@/lib/game";
import { equipmentEntries, powerEntries } from "@/components/game/book-entries";

const sheet = () => newSheet();

describe("organização da ficha", () => {
  it("separa o inventário em seções", () => {
    expect(itemSection(blankItem("inventario", { itemType: "consumable" }))).toBe("consumivel");
    expect(itemSection(blankItem("inventario", { itemType: "document" }))).toBe("documento");
    expect(itemSection(blankItem("inventario", { itemType: "equipment", defenseBonus: 5 }))).toBe(
      "protecao",
    );
    expect(itemSection(blankItem("inventario", { section: "municao" }))).toBe("municao");
  });

  it("consumíveis do catálogo já sabem o que fazem ao usar", () => {
    const entries = equipmentEntries("inventario");
    const cicatrizante = entries.find((entry) => entry.name === "Cicatrizante");
    expect(cicatrizante?.item.onUse).toMatchObject({ resource: "life", amount: "2d8+2" });
    const estimulante = entries.find((entry) => entry.name === "Estimulante");
    expect(estimulante?.item.onUse?.temporary).toBe(true);
    expect(entries.filter((entry) => entry.item.section === "municao").length).toBeGreaterThan(0);
  });

  it("cura sem passar do máximo e dá PV temporários à parte", () => {
    const base = sheet();
    base.resources.life = { current: 5, max: 10 };
    const healed = applyOnUse(
      base,
      blankItem("inventario", {
        name: "Cura",
        onUse: { resource: "life", amount: "9", temporary: false, effects: [], duration: "" },
      }),
      9,
    );
    expect(healed.resources.life.current).toBe(10);
    const temp = applyOnUse(
      base,
      blankItem("inventario", {
        name: "Anti",
        onUse: { resource: "life", amount: "4", temporary: true, effects: [], duration: "" },
      }),
      4,
    );
    expect(temp.tempPoints.life).toBe(4);
    expect(temp.resources.life.current).toBe(5);
  });

  it("efeitos temporários entram nos modificadores da ficha", () => {
    const item = blankItem("inventario", {
      name: "Estimulante",
      onUse: {
        resource: "",
        amount: "",
        temporary: false,
        effects: [{ type: "pericia", target: "Reflexos", value: 2 }],
        duration: "1d4 rodadas",
      },
    });
    expect(hasOnUse(item)).toBe(true);
    const used = applyOnUse(sheet(), item, 0);
    expect(used.activeEffects).toHaveLength(1);
    expect(sheetModifiers(used, []).skills["Reflexos"]).toBe(2);
  });

  it("ritual com duração sustentada fica no HUD", () => {
    expect(isSustained(blankItem("rituais", { duration: "Sustentada" }))).toBe(true);
    expect(isSustained(blankItem("rituais", { duration: "Cena" }))).toBe(false);
    expect(isSustained(blankItem("habilidades", { sustained: true }))).toBe(true);
  });

  it("poderes do catálogo vêm marcados pela origem", () => {
    const s = sheet();
    s.className = "Combatente";
    const sources = new Set(powerEntries(s, "").map((entry) => entry.item.source));
    expect(sources).toEqual(new Set(["classe", "trilha", "geral", "paranormal", "origem"]));
  });

  it("efeitos ativos e pontos temporários sobrevivem ao merge", () => {
    const base = sheet();
    const mine = { ...base, tempPoints: { life: 3, sanity: 0, effort: 0 } };
    const merged = mergeOwnerSheet(mine, base, base);
    expect(merged.tempPoints.life).toBe(3);
  });

  it("pontos temporários são gastos primeiro e contam para pagar", () => {
    const base = { ...sheet(), tempPoints: { life: 0, sanity: 0, effort: 4 } };
    base.resources.effort = { current: 1, max: 10 };
    expect(canPay(base, { life: 0, sanity: 0, effort: 5 })).toBe(true);
    const paid = payCosts(base, { life: 0, sanity: 0, effort: 3 });
    expect(paid.tempPoints.effort).toBe(1);
    expect(paid.resources.effort.current).toBe(1);
    const more = payCosts(paid, { life: 0, sanity: 0, effort: 2 });
    expect(more.tempPoints.effort).toBe(0);
    expect(more.resources.effort.current).toBe(0);
  });
});
