import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  canAnimate3d,
  criticalOf,
  diceFromOutput,
  diceGroups,
  flatModifier,
  type ShownDie,
} from "@/lib/dice-plan";
import type { RollBonus, RollResult } from "@/lib/game";

const storageKey = "eclipse:dados-animados";
const listeners = new Set<() => void>();
function readSetting() {
  try {
    return window.localStorage.getItem(storageKey) !== "nao";
  } catch {
    return true;
  }
}
/** Preferência "Dados animados?" deste aparelho (padrão: Sim). */
export function useAnimatedDice(): [boolean, (value: boolean) => void] {
  const value = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
    readSetting,
    () => true,
  );
  const set = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(storageKey, next ? "sim" : "nao");
    } catch {
      // sem armazenamento: vale só nesta aba
    }
    listeners.forEach((listener) => listener());
  }, []);
  return [value, set];
}
let webgl: boolean | null = null;
function hasWebGL() {
  if (webgl === null) {
    try {
      const canvas = document.createElement("canvas");
      webgl = !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      webgl = false;
    }
  }
  return webgl;
}
/** Caixinha de escolha: Dados animados? Sim / Não. */
export function DiceToggle({ compact = false }: { compact?: boolean }) {
  const [animated, setAnimated] = useAnimatedDice();
  const [supported, setSupported] = useState(true);
  useEffect(() => setSupported(hasWebGL()), []);
  return (
    <fieldset className={`dice-toggle ${compact ? "compact" : ""}`}>
      <legend>Dados animados?</legend>
      <label>
        <input
          type="radio"
          name={compact ? "dice-anim-top" : "dice-anim"}
          checked={animated}
          onChange={() => setAnimated(true)}
        />
        <span>Sim</span>
      </label>
      <label>
        <input
          type="radio"
          name={compact ? "dice-anim-top" : "dice-anim"}
          checked={!animated}
          onChange={() => setAnimated(false)}
        />
        <span>Não</span>
      </label>
      {animated && !supported && !compact && (
        <small>Este navegador não mostra 3D; os dados aparecem direto no resultado.</small>
      )}
    </fieldset>
  );
}

type Shown = {
  id: number;
  label: string;
  expression: string;
  mode: "3d" | "light";
  result?: RollResult;
  dice?: ShownDie[];
  bonuses: RollBonus[];
  threat: number;
  step: number;
  settled: boolean;
};
type Handle = { finish: (result: RollResult) => void | Promise<void>; cancel: () => void };
type Begin = (
  label: string,
  expression: string,
  bonuses?: RollBonus[],
  options?: { threat?: number },
) => Handle;
const DiceContext = createContext<{ begin: Begin } | null>(null);

/** Use em volta de cada rolagem: begin() antes de pedir ao servidor, finish() com o resultado. */
export function useDiceRoll() {
  const context = useContext(DiceContext);
  return (
    context ?? {
      begin: () => ({ finish: () => {}, cancel: () => {} }),
    }
  );
}

type Stage = import("./dice-3d").DiceStage;
let stageModule: Promise<typeof import("./dice-3d")> | null = null;

export function DiceProvider({ children }: { children: React.ReactNode }) {
  const [animated] = useAnimatedDice();
  const [shown, setShown] = useState<Shown | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const counter = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const clear = useCallback((id: number) => {
    setShown((current) => (current?.id === id ? null : current));
  }, []);
  useEffect(
    () => () => {
      stage.current?.dispose();
      clearTimeout(hideTimer.current);
    },
    [],
  );
  const begin = useCallback(
    (
      label: string,
      expression: string,
      given: RollBonus[] = [],
      options: { threat?: number } = {},
    ): Handle => {
      const threat = options.threat ?? 20;
      const id = ++counter.current;
      const groups = diceGroups(expression);
      const mode = animated && hasWebGL() && canAnimate3d(groups) ? "3d" : "light";
      clearTimeout(hideTimer.current);
      stage.current?.dispose();
      stage.current = null;
      const flat = flatModifier(expression);
      const bonuses =
        given.length > 0 ? given : flat !== 0 ? [{ label: "Modificador", value: flat }] : [];
      setShown({ id, label, expression, mode, bonuses, threat, step: 0, settled: false });
      let started: Promise<Stage | null> = Promise.resolve(null);
      if (mode === "3d") {
        stageModule ??= import("./dice-3d");
        started = stageModule
          .then(async (module) => {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            if (counter.current !== id || !canvas.current) return null;
            const created = new module.DiceStage(canvas.current);
            created.start(groups);
            stage.current = created;
            return created;
          })
          .catch((error) => {
            console.warn("Dados 3D indisponíveis, usando modo leve.", error);
            return null;
          });
      }
      const hideLater = (ms: number) => {
        hideTimer.current = setTimeout(() => {
          if (counter.current !== id) return;
          stage.current?.dispose();
          stage.current = null;
          clear(id);
        }, ms);
      };
      const startedAt = performance.now();
      return {
        async finish(result) {
          const wait = (mode === "3d" ? 750 : 0) - (performance.now() - startedAt);
          if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
          const dice = diceFromOutput(expression, result.output);
          setShown((current) => (current?.id === id ? { ...current, result, dice } : current));
          void started.then(async (created) => {
            if (counter.current !== id) return;
            if (created) await created.settle(dice);
            if (counter.current !== id) return;
            // Como no Baldur's Gate: o dado aparece primeiro e cada bônus entra somando.
            setShown((current) => (current?.id === id ? { ...current, settled: true } : current));
            const steps = created ? bonuses.length : 0;
            if (!created)
              setShown((current) =>
                current?.id === id ? { ...current, step: bonuses.length } : current,
              );
            for (let step = 1; step <= steps; step++) {
              await new Promise((resolve) => setTimeout(resolve, step === 1 ? 650 : 520));
              if (counter.current !== id) return;
              setShown((current) => (current?.id === id ? { ...current, step } : current));
            }
            hideLater((created ? 2200 : 2400) + (criticalOf(dice, threat) ? 900 : 0));
          });
        },
        cancel() {
          if (counter.current !== id) return;
          stage.current?.dispose();
          stage.current = null;
          clear(id);
        },
      };
    },
    [animated, clear],
  );
  const bonusTotal = shown ? shown.bonuses.reduce((sum, bonus) => sum + bonus.value, 0) : 0;
  const diceTotal = shown?.result ? shown.result.total - bonusTotal : 0;
  const shownTotal = shown
    ? diceTotal + shown.bonuses.slice(0, shown.step).reduce((sum, bonus) => sum + bonus.value, 0)
    : 0;
  const finished = !!shown && shown.step >= shown.bonuses.length;
  const critical = shown?.dice ? criticalOf(shown.dice, shown.threat) : null;
  const natural20 = !!shown?.dice?.some(
    (die) => die.sides === 20 && !die.dropped && die.value === 20,
  );
  return (
    <DiceContext.Provider value={{ begin }}>
      {children}
      {shown && (
        <div
          className={`dice-overlay ${shown.mode} ${shown.settled && critical ? `crit-${critical}` : ""}`}
          aria-live="polite"
        >
          {shown.mode === "3d" && (
            <canvas ref={canvas} className="dice-canvas" aria-hidden="true" />
          )}
          {shown.result && shown.settled && (
            <button
              type="button"
              className={`dice-result ${critical ? `crit-${critical}` : ""}`}
              onClick={() => {
                stage.current?.dispose();
                stage.current = null;
                clear(shown.id);
              }}
              title="Fechar"
            >
              {critical && (
                <span className="dice-crit-banner">
                  {critical === "failure"
                    ? "Falha crítica"
                    : natural20
                      ? "Sucesso crítico!"
                      : "Acerto crítico!"}
                </span>
              )}
              <span className="dice-result-label">{shown.label}</span>
              <strong key={shownTotal} className={`dice-total ${finished ? "final" : ""}`}>
                {shownTotal}
              </strong>
              <span className="dice-result-dice">
                {(shown.dice ?? []).map((die, index) => (
                  <span
                    key={index}
                    className={die.dropped ? "dropped" : ""}
                    title={`d${die.sides}`}
                  >
                    {die.value}
                  </span>
                ))}
              </span>
              {shown.bonuses.length > 0 && (
                <span className="dice-bonuses">
                  {shown.bonuses.map((bonus, index) => (
                    <span key={index} className={index < shown.step ? "shown" : "waiting"}>
                      <b>
                        {bonus.value > 0 ? "+" : "−"}
                        {Math.abs(bonus.value)}
                      </b>
                      {bonus.label}
                    </span>
                  ))}
                </span>
              )}
            </button>
          )}
        </div>
      )}
    </DiceContext.Provider>
  );
}
