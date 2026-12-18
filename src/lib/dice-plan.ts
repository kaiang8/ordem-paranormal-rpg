/** Dados que a animação precisa mostrar, lidos da expressão e do resultado do servidor. */
export type DieGroup = { count: number; sides: number };
export type ShownDie = { sides: number; value: number; dropped: boolean };
export const animatedSides = [4, 6, 8, 10, 12, 20] as const;
export function diceGroups(expression: string): DieGroup[] {
  return [...expression.replace(/\s/g, "").matchAll(/(\d+)d(\d+)/gi)].map((match) => ({
    count: Number(match[1]),
    sides: Number(match[2]),
  }));
}
export function diceFromOutput(expression: string, output: string): ShownDie[] {
  const groups = diceGroups(expression);
  const body = output.slice(output.indexOf(":") + 1, output.lastIndexOf("="));
  const brackets = [...body.matchAll(/\[([^\]]*)\]/g)].map((match) => match[1] ?? "");
  const dice: ShownDie[] = [];
  groups.forEach((group, index) => {
    const entries = (brackets[index] ?? "")
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
    for (const entry of entries) {
      const value = Number.parseInt(entry, 10);
      if (Number.isNaN(value)) continue;
      dice.push({ sides: group.sides, value, dropped: /d$/.test(entry) });
    }
  });
  return dice;
}
/** A animação 3D só mostra dados de faces conhecidas e no máximo 12 de uma vez. */
export function canAnimate3d(groups: DieGroup[]) {
  const total = groups.reduce((sum, group) => sum + group.count, 0);
  return (
    total > 0 &&
    total <= 12 &&
    groups.every((group) => (animatedSides as readonly number[]).includes(group.sides))
  );
}
/** Parte fixa somada ao final (ex.: +5 em 2d20kh1+5). */
export function flatModifier(expression: string) {
  const cleaned = expression.replace(/\s/g, "").replace(/\d+d\d+(k[hl]\d+)?/gi, "");
  return [...cleaned.matchAll(/([+-])(\d+)/g)].reduce(
    (sum, match) => sum + (match[1] === "-" ? -1 : 1) * Number(match[2]),
    0,
  );
}
/**
 * Crítico no d20 que vale (os descartados não contam): 20 natural, ou a partir da margem de
 * ameaça da arma; 1 natural é falha crítica.
 */
export function criticalOf(dice: ShownDie[], threat = 20): "success" | "failure" | null {
  const kept = dice.filter((die) => die.sides === 20 && !die.dropped);
  if (kept.some((die) => die.value >= Math.min(20, threat))) return "success";
  if (kept.some((die) => die.value === 1)) return "failure";
  return null;
}
