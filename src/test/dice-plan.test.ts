import { describe, it, expect } from "vitest";
import { canAnimate3d, diceFromOutput, diceGroups, flatModifier } from "@/lib/dice-plan";
describe("Plano da animação dos dados", () => {
  it("lê dados mantidos e descartados de um teste com vantagem", () => {
    expect(diceFromOutput("3d20kh1+10", "3d20kh1+10: [7, 1d, 2d]+10 = 17")).toEqual([
      { sides: 20, value: 7, dropped: false },
      { sides: 20, value: 1, dropped: true },
      { sides: 20, value: 2, dropped: true },
    ]);
  });
  it("separa grupos de dados diferentes", () => {
    expect(diceFromOutput("1d8+1d6+3", "1d8+1d6+3: [4]+[5]+3 = 12")).toEqual([
      { sides: 8, value: 4, dropped: false },
      { sides: 6, value: 5, dropped: false },
    ]);
    expect(flatModifier("1d8+1d6+3")).toBe(3);
    expect(flatModifier("2d20kh1-2")).toBe(-2);
  });
  it("só anima em 3D dados conhecidos e em quantidade razoável", () => {
    expect(canAnimate3d(diceGroups("2d20kh1+5"))).toBe(true);
    expect(canAnimate3d(diceGroups("1d100"))).toBe(false);
    expect(canAnimate3d(diceGroups("20d6"))).toBe(false);
  });
});
describe("Críticos", () => {
  it("só conta o d20 que vale", async () => {
    const { criticalOf } = await import("@/lib/dice-plan");
    expect(criticalOf([{ sides: 20, value: 20, dropped: false }])).toBe("success");
    expect(
      criticalOf([
        { sides: 20, value: 20, dropped: true },
        { sides: 20, value: 7, dropped: false },
      ]),
    ).toBeNull();
    expect(criticalOf([{ sides: 20, value: 1, dropped: false }])).toBe("failure");
    expect(criticalOf([{ sides: 6, value: 1, dropped: false }])).toBeNull();
  });
});
