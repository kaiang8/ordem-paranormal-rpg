import { DiceRoll, NumberGenerator } from "@dice-roller/rpg-dice-roller";
export function validateExpression(expression: string) {
  if (
    !/^(?:[1-9]\d?d(?:[1-9]\d{0,3})(?:k[hl][1-9]\d?)?)(?:[+-](?:[1-9]\d?d[1-9]\d{0,3}|\d{1,4}))*(?:\*[1-9]\d{0,2})?$/.test(
      expression.replace(/\s/g, ""),
    )
  )
    throw new Error("Use uma expressão como 2d6+3 ou 3d20kh1+5. Limite: 99 dados por grupo.");
  return expression.replace(/\s/g, "");
}
export function rollDice(expression: string) {
  NumberGenerator.generator.engine = {
    next() {
      const values = new Int32Array(1);
      crypto.getRandomValues(values);
      return values[0] ?? 0;
    },
  };
  const dice = new DiceRoll(validateExpression(expression));
  return { total: dice.total, output: dice.output };
}
