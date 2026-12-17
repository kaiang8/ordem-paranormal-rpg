import { describe, it, expect } from "vitest";
import { faceCounts } from "@/components/game/dice-3d";
describe("Modelos 3D dos dados", () => {
  it("cada dado tem uma face por número", () => {
    expect(faceCounts()).toEqual({ 4: 4, 6: 6, 8: 8, 10: 10, 12: 12, 20: 20 });
  });
});
