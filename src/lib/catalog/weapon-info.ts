// Tipos locais (sem importar de game.ts, que usa este arquivo ao ler fichas).
type Info = {
  proficiency: "" | "simples" | "taticas" | "pesadas";
  weaponType: "" | "corpo" | "arremesso" | "disparo" | "fogo";
  grip: "" | "leve" | "uma" | "duas";
};
type Row = [proficiency: Info["proficiency"], type: Info["weaponType"], grip: Info["grip"]];

/**
 * Proficiência, tipo e empunhadura das armas do catálogo, das tabelas do livro (Tabela 3.3)
 * e do homebrew. Onde os dois têm a mesma arma, vale a linha do homebrew (ele substitui o item).
 */
const rows: Record<string, Row> = {
  // Livro — armas simples
  Coronhada: ["", "corpo", "leve"],
  Faca: ["simples", "corpo", "leve"],
  Martelo: ["simples", "corpo", "leve"],
  Punhal: ["simples", "corpo", "leve"],
  Bastão: ["simples", "corpo", "uma"],
  Machete: ["simples", "corpo", "uma"],
  Lança: ["simples", "corpo", "uma"],
  Cajado: ["simples", "corpo", "duas"],
  Arco: ["simples", "disparo", "duas"],
  Besta: ["simples", "disparo", "duas"],
  Pistola: ["simples", "fogo", "leve"],
  Revólver: ["simples", "fogo", "leve"],
  "Fuzil de caça": ["simples", "fogo", "duas"],
  // Livro — armas táticas
  Machadinha: ["taticas", "corpo", "leve"],
  Nunchaku: ["taticas", "corpo", "leve"],
  Corrente: ["taticas", "corpo", "uma"],
  Espada: ["taticas", "corpo", "uma"],
  Florete: ["taticas", "corpo", "uma"],
  Machado: ["taticas", "corpo", "uma"],
  Maça: ["taticas", "corpo", "uma"],
  Acha: ["taticas", "corpo", "duas"],
  Gadanho: ["taticas", "corpo", "duas"],
  Katana: ["taticas", "corpo", "duas"],
  Montante: ["taticas", "corpo", "duas"],
  Motosserra: ["taticas", "corpo", "duas"],
  "Arco composto": ["taticas", "disparo", "duas"],
  Balestra: ["taticas", "disparo", "duas"],
  Submetralhadora: ["taticas", "fogo", "uma"],
  "Fuzil de assalto": ["taticas", "fogo", "duas"],
  // Livro — armas pesadas
  Bazuca: ["pesadas", "fogo", "duas"],
  "Lança-chamas": ["pesadas", "fogo", "duas"],
  // Improvisadas
  "Arma improvisada": ["", "corpo", "uma"],
  "Ataque desarmado": ["", "corpo", "leve"],
  // Homebrew — armas simples
  Foice: ["simples", "corpo", "leve"],
  Macuahuitl: ["simples", "corpo", "uma"],
  Marreta: ["simples", "corpo", "uma"],
  Wakizashi: ["simples", "corpo", "uma"],
  Manopla: ["simples", "corpo", "uma"],
  Mangual: ["simples", "corpo", "uma"],
  "Espada Curta": ["simples", "corpo", "uma"],
  "Martelo Pesado": ["simples", "corpo", "duas"],
  Pá: ["simples", "corpo", "duas"],
  Garrote: ["simples", "corpo", "duas"],
  "Pregador Pneumático": ["simples", "disparo", "uma"],
  Estilingue: ["simples", "disparo", "duas"],
  "Revólver Compacto": ["simples", "fogo", "leve"],
  "Arma de Choque": ["simples", "fogo", "leve"],
  // Homebrew — armas táticas
  Chakram: ["taticas", "corpo", "leve"],
  Chicote: ["taticas", "corpo", "leve"],
  Leque: ["taticas", "corpo", "leve"],
  "Neko-te": ["taticas", "corpo", "leve"],
  Tonfa: ["taticas", "corpo", "leve"],
  Baioneta: ["taticas", "corpo", "leve"],
  "Faca Tática": ["taticas", "corpo", "leve"],
  "Gancho de Carne": ["taticas", "corpo", "leve"],
  "Bastão de Choque": ["taticas", "corpo", "uma"],
  Shikomizue: ["taticas", "corpo", "uma"],
  "Bastão Policial": ["taticas", "corpo", "uma"],
  Picareta: ["taticas", "corpo", "uma"],
  Rapieira: ["taticas", "corpo", "uma"],
  "Sabre Serrilhado": ["taticas", "corpo", "uma"],
  Tridente: ["taticas", "corpo", "uma"],
  Nodachi: ["taticas", "corpo", "duas"],
  Sansetsukon: ["taticas", "corpo", "duas"],
  "Lâmina Dupla": ["taticas", "corpo", "duas"],
  "Kusari-Gama": ["taticas", "corpo", "duas"],
  Alabarda: ["taticas", "corpo", "duas"],
  "Lança Montada": ["taticas", "corpo", "duas"],
  "Maça Pesada": ["taticas", "corpo", "duas"],
  Bumerangue: ["taticas", "arremesso", ""],
  Rede: ["taticas", "arremesso", ""],
  Shuriken: ["taticas", "arremesso", ""],
  "Pistola de Cutelo": ["taticas", "fogo", "leve"],
  "Pistola de Dardos": ["taticas", "fogo", "leve"],
  "Pistola Pesada": ["taticas", "fogo", "uma"],
  "Canhão de Mão": ["taticas", "fogo", "uma"],
  Bacamarte: ["taticas", "fogo", "uma"],
  "Fuzil de Precisão": ["taticas", "fogo", "duas"],
  Espingarda: ["taticas", "fogo", "duas"],
  "Espingarda de Cano Duplo": ["taticas", "fogo", "duas"],
  "Lança-granadas de Tiro Único": ["taticas", "fogo", "duas"],
  Machadoze: ["taticas", "fogo", "duas"],
  "Fuzil Serra": ["taticas", "fogo", "duas"],
  // Homebrew — armas pesadas
  "Machado de Batalha": ["pesadas", "corpo", "duas"],
  "Ninho de Abelhas": ["pesadas", "disparo", "duas"],
  "Fuzil Antimaterial": ["pesadas", "fogo", "duas"],
  Metralhadora: ["pesadas", "fogo", "duas"],
  Minigun: ["pesadas", "fogo", "duas"],
  "Lança-mísseis Teleguiado": ["pesadas", "fogo", "duas"],
  "Lançador Múltiplo de Granadas": ["pesadas", "fogo", "duas"],
  "Rifle Eletromagnético": ["pesadas", "fogo", "duas"],
};
const byPlainName = new Map(
  Object.entries(rows).map(([name, row]) => [
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase(),
    row,
  ]),
);
export function weaponInfo(name: string): Partial<Info> {
  const row = byPlainName.get(
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase(),
  );
  if (!row) return {};
  const [proficiency, weaponType, grip] = row;
  return { proficiency, weaponType, grip };
}
/** Armas do catálogo com dois tipos de dano somados (o homebrew diz "dano de cada tipo"). */
export const secondaryDamageInfo: Record<
  string,
  {
    expression: string;
    damageType: string;
    secondaryDamage: string;
    secondaryType: string;
    secondaryCritical: boolean;
  }
> = {
  Macuahuitl: {
    expression: "1d4",
    damageType: "Impacto",
    secondaryDamage: "1d4",
    secondaryType: "Corte",
    secondaryCritical: true,
  },
};
