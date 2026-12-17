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
  diceFromOutput,
  diceGroups,
  flatModifier,
  type ShownDie,
} from "@/lib/dice-plan";
import type { RollResult } from "@/lib/game";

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
  settled: boolean;
};
type Handle = { finish: (result: RollResult) => void | Promise<void>; cancel: () => void };
const DiceContext = createContext<{ begin: (label: string, expression: string) => Handle } | null>(
  null,
);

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
    (label: string, expression: string): Handle => {
      const id = ++counter.current;
      const groups = diceGroups(expression);
      const mode = animated && hasWebGL() && canAnimate3d(groups) ? "3d" : "light";
      clearTimeout(hideTimer.current);
      stage.current?.dispose();
      stage.current = null;
      setShown({ id, label, expression, mode, settled: false });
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
            setShown((current) => (current?.id === id ? { ...current, settled: true } : current));
            hideLater(created ? 2300 : 1900);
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
  const modifier = shown ? flatModifier(shown.expression) : 0;
  return (
    <DiceContext.Provider value={{ begin }}>
      {children}
      {shown && (
        <div className={`dice-overlay ${shown.mode}`} aria-live="polite">
          {shown.mode === "3d" && (
            <canvas ref={canvas} className="dice-canvas" aria-hidden="true" />
          )}
          {shown.result && shown.settled && (
            <button
              type="button"
              className="dice-result"
              onClick={() => {
                stage.current?.dispose();
                stage.current = null;
                clear(shown.id);
              }}
              title="Fechar"
            >
              <span className="dice-result-label">{shown.label}</span>
              <strong>{shown.result.total}</strong>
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
                {modifier !== 0 && (
                  <em>
                    {modifier > 0 ? "+" : "−"}
                    {Math.abs(modifier)}
                  </em>
                )}
              </span>
            </button>
          )}
        </div>
      )}
    </DiceContext.Provider>
  );
}
