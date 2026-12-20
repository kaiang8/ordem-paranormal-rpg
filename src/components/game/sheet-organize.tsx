import { useState } from "react";
import {
  ChevronDown,
  Hourglass,
  Lock,
  Plus,
  RotateCw,
  Sparkles,
  Users,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  attributes,
  attributeNames,
  describeEffect,
  describeOnUse,
  ritualElements,
  sectionLabels,
  skillDefaults,
  itemSections,
  type ConditionEffect,
  type Item,
  type ItemSection,
  type OnUse,
  type Sheet,
} from "@/lib/game";
import { classCatalog } from "@/lib/catalog/classes";
import { Choice, Field } from "./fields";

/**
 * Botões de filtro em linha (sub-abas). Com contagem, as opções vazias somem e a linha
 * inteira some quando não há o que filtrar (menos de duas categorias com itens).
 */
export function FilterChips<T extends string | number>({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const [all, ...rest] = options;
  const counted = rest.some((option) => option.count !== undefined);
  const filled = rest.filter((option) => (option.count ?? 1) > 0);
  if (counted && filled.length < 2 && value === all?.value) return null;
  const shown = counted
    ? options.filter(
        (option, index) => index === 0 || (option.count ?? 1) > 0 || option.value === value,
      )
    : options;
  return (
    <div className={`filter-chips ${className}`} role="tablist" aria-label={label}>
      {shown.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={`filter-chip ${value === option.value ? "active" : ""} chip-${String(
            option.value,
          )
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && <small>{option.count}</small>}
        </button>
      ))}
    </div>
  );
}

export const elementOptions = ["", ...ritualElements] as const;

/**
 * HUD do turno: PE gastos no turno (contra o limite), efeitos sustentados que cobram PE no
 * início de cada turno, bônus temporários e pontos temporários.
 */
export function TurnPanel({
  sheet,
  limit,
  editable,
  onPatch,
}: {
  sheet: Sheet;
  limit: number;
  editable: boolean;
  onPatch: (patch: Partial<Sheet>) => void;
}) {
  const sustained = sheet.activeEffects.filter((effect) => effect.kind === "sustentado");
  const temporary = sheet.activeEffects.filter((effect) => effect.kind === "temporario");
  const upkeep = sustained.reduce((sum, effect) => sum + effect.upkeep, 0);
  const temp = sheet.tempPoints;
  const over = sheet.turnSpent > limit;
  function newTurn() {
    const effort = sheet.resources.effort.current;
    if (upkeep > effort) {
      if (
        !window.confirm(
          `Manter os efeitos sustentados custa ${upkeep} PE e você tem ${effort}. Encerrar os sustentados e começar o turno?`,
        )
      )
        return;
      onPatch({
        turnSpent: 0,
        activeEffects: sheet.activeEffects.filter((effect) => effect.kind !== "sustentado"),
      });
      return;
    }
    onPatch({
      turnSpent: upkeep,
      resources: {
        ...sheet.resources,
        effort: { ...sheet.resources.effort, current: effort - upkeep },
      },
    });
  }
  const remove = (id: string) =>
    onPatch({ activeEffects: sheet.activeEffects.filter((effect) => effect.id !== id) });
  const hasTemp = temp.life + temp.sanity + temp.effort > 0;
  return (
    <div className={`turn-panel ${sustained.length || temporary.length || hasTemp ? "busy" : ""}`}>
      <div className="turn-head">
        <span className={over ? "over" : ""} title="PE gastos neste turno / limite de PE por turno">
          PE no turno{" "}
          <strong>
            {sheet.turnSpent}/{limit}
          </strong>
        </span>
        {upkeep > 0 && (
          <span title="Cobrado no início de cada turno pelos efeitos sustentados">
            Manutenção <strong>{upkeep} PE</strong>
          </span>
        )}
        {editable && (
          <Button
            size="sm"
            variant="ghost"
            onClick={newTurn}
            title="Zera os PE do turno e cobra a manutenção"
          >
            <RotateCw /> Novo turno{upkeep ? ` (–${upkeep} PE)` : ""}
          </Button>
        )}
      </div>
      {over && <p className="turn-warning">Acima do limite de PE por turno.</p>}
      {(sustained.length > 0 || temporary.length > 0 || hasTemp) && (
        <ul className="active-effects">
          {sustained.map((effect) => (
            <li key={effect.id} className="sustained">
              <Hourglass size={13} />
              <span>
                <strong>{effect.name}</strong>
                <small>Sustentado · {effect.upkeep} PE por turno</small>
              </span>
              {editable && (
                <button
                  type="button"
                  aria-label={`Encerrar ${effect.name}`}
                  onClick={() => remove(effect.id)}
                >
                  <X size={13} />
                </button>
              )}
            </li>
          ))}
          {temporary.map((effect) => (
            <li key={effect.id} className="temporary">
              <Sparkles size={13} />
              <span>
                <strong>{effect.name}</strong>
                <small>
                  {effect.effects.map(describeEffect).join(", ")}
                  {effect.duration ? ` · ${effect.duration}` : ""}
                </small>
              </span>
              {editable && (
                <button
                  type="button"
                  aria-label={`Encerrar ${effect.name}`}
                  onClick={() => remove(effect.id)}
                >
                  <X size={13} />
                </button>
              )}
            </li>
          ))}
          {hasTemp && (
            <li className="temporary">
              <Sparkles size={13} />
              <span>
                <strong>Pontos temporários</strong>
                <small>
                  {[
                    temp.life ? `+${temp.life} PV` : "",
                    temp.sanity ? `+${temp.sanity} SAN` : "",
                    temp.effort ? `+${temp.effort} PE` : "",
                  ]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  (somem no fim da cena)
                </small>
              </span>
              {editable && (
                <button
                  type="button"
                  aria-label="Zerar pontos temporários"
                  onClick={() => onPatch({ tempPoints: { life: 0, sanity: 0, effort: 0 } })}
                >
                  <X size={13} />
                </button>
              )}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** Trilha escolhida na aba Poderes: os 4 poderes, o que o NEX libera e a Versatilidade. */
export function TrackPanel({
  sheet,
  editable,
  onAdd,
  onChooseTrack,
}: {
  sheet: Sheet;
  editable: boolean;
  onAdd: (item: Partial<Item> & { kind: Item["kind"] }) => void;
  onChooseTrack: () => void;
}) {
  const catalog = classCatalog(sheet.className);
  const [showVersatility, setShowVersatility] = useState(false);
  const [open, setOpen] = useState(false);
  if (!catalog) return null;
  const track = catalog.tracks.find((entry) => entry.name === sheet.track);
  const owned = new Set(sheet.items.map((item) => item.name));
  const versatilityTaken = sheet.items.some((item) => item.source === "versatilidade");
  const trackAbilities =
    catalog?.tracks.find((entry) => entry.name === sheet.track)?.abilities ?? [];
  const ownedCount = trackAbilities.filter((ability) => owned.has(ability.name)).length;
  const available = trackAbilities.filter(
    (ability) => sheet.nex >= ability.nex && !owned.has(ability.name),
  ).length;
  if (!track)
    return (
      <div className="track-panel empty">
        <p>
          {sheet.nex >= 10
            ? "Escolha sua trilha para ver os poderes dela aqui."
            : "A trilha é escolhida em NEX 10%."}
        </p>
        {editable && (
          <Button size="sm" variant="outline" onClick={onChooseTrack}>
            Escolher trilha
          </Button>
        )}
      </div>
    );
  return (
    <div className={`track-panel ${open ? "open" : "closed"}`}>
      <button
        type="button"
        className="track-head"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="field-caption">TRILHA</span>
        <strong>{track.name}</strong>
        {track.status && <em>{track.status}</em>}
        <span className="track-summary">
          {ownedCount}/{track.abilities.length} na ficha
          {available > 0 && <b> · {available} para adicionar</b>}
        </span>
        <span className="track-toggle">
          {open ? "Fechar" : available > 0 ? "Adicionar poderes" : "Ver poderes"}
          <ChevronDown size={14} />
        </span>
      </button>
      {open && (
        <>
          <ol className="track-steps">
            {track.abilities.map((ability) => {
              const unlocked = sheet.nex >= ability.nex;
              const has = owned.has(ability.name);
              return (
                <li
                  key={`${ability.nex}-${ability.name}`}
                  className={`${unlocked ? "" : "locked"} ${has ? "owned" : ""}`}
                >
                  <span className="track-nex">NEX {ability.nex}%</span>
                  <div>
                    <strong>{ability.name}</strong>
                    <p>{ability.description}</p>
                  </div>
                  {has ? (
                    <span className="track-state">
                      <Check size={13} /> na ficha
                    </span>
                  ) : unlocked ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!editable}
                      onClick={() =>
                        onAdd({
                          kind: "habilidades",
                          name: ability.name,
                          description: `Trilha ${track.name}, NEX ${ability.nex}%. ${ability.description}`,
                          source: "trilha",
                          weight: 0,
                        })
                      }
                    >
                      <Plus /> Adicionar
                    </Button>
                  ) : (
                    <span className="track-state">
                      <Lock size={12} /> NEX {ability.nex}%
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          {sheet.nex >= 50 && (
            <div className="versatility">
              <button
                type="button"
                className="versatility-toggle"
                onClick={() => setShowVersatility((v) => !v)}
              >
                <strong>Versatilidade (NEX 50%)</strong>
                <span>
                  {versatilityTaken
                    ? "já escolhida"
                    : "um poder de classe ou o primeiro poder de outra trilha da sua classe"}
                </span>
              </button>
              {showVersatility && (
                <ul>
                  {catalog.tracks
                    .filter((entry) => entry.name !== track.name)
                    .map((entry) => {
                      const first = entry.abilities.find((ability) => ability.nex === 10);
                      if (!first) return null;
                      const has = owned.has(first.name);
                      return (
                        <li key={entry.name}>
                          <span>
                            <strong>{first.name}</strong> <small>({entry.name})</small>
                            <small className="block">{first.description}</small>
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={!editable || has || versatilityTaken}
                            onClick={() =>
                              onAdd({
                                kind: "habilidades",
                                name: first.name,
                                description: `Versatilidade: primeiro poder da trilha ${entry.name}. ${first.description}`,
                                source: "versatilidade",
                                weight: 0,
                              })
                            }
                          >
                            {has ? "Na ficha" : "Escolher"}
                          </Button>
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export const powerFilterOptions = [
  { value: "todos", label: "Todos" },
  { value: "classe", label: "Classe" },
  { value: "trilha", label: "Trilha" },
  { value: "paranormal", label: "Paranormais" },
  { value: "origem", label: "Origem" },
  { value: "geral", label: "Gerais" },
  { value: "outros", label: "Outros" },
] as const;
export type PowerFilter = (typeof powerFilterOptions)[number]["value"];
export function powerMatches(item: Item, filter: PowerFilter) {
  if (filter === "todos") return true;
  const source = item.source === "versatilidade" ? "trilha" : item.source;
  if (filter === "outros")
    return !["classe", "trilha", "paranormal", "origem", "geral"].includes(source);
  return source === filter;
}

/** Escolhe em quem usar o consumível: você ou um agente da campanha. */
export function UseItemDialog({
  item,
  self,
  targets,
  onClose,
  onUse,
}: {
  item: Item | null;
  self: { id: string; name: string };
  targets: { id: string; name: string; player: string }[];
  onClose: () => void;
  onUse: (targetId: string) => void;
}) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="editor-modal">
        <DialogTitle>Usar {item?.name}</DialogTitle>
        <DialogDescription>
          {item ? describeOnUse(item.onUse) || item.description : ""}
        </DialogDescription>
        <div className="use-targets">
          <Button onClick={() => onUse(self.id)}>Em mim ({self.name})</Button>
          {targets.length > 0 && (
            <>
              <span className="field-caption">
                <Users size={12} /> EM OUTRO AGENTE DA CAMPANHA
              </span>
              {targets.map((target) => (
                <Button key={target.id} variant="outline" onClick={() => onUse(target.id)}>
                  {target.name}
                  {target.player ? <small> · {target.player}</small> : null}
                </Button>
              ))}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Editor do "Ao usar" de um item. */
export function OnUseEditor({
  value,
  onChange,
}: {
  value: OnUse;
  onChange: (value: OnUse) => void;
}) {
  const set = (patch: Partial<OnUse>) => onChange({ ...value, ...patch });
  const setEffect = (index: number, patch: Partial<ConditionEffect>) =>
    set({
      effects: value.effects.map((effect, i) => (i === index ? { ...effect, ...patch } : effect)),
    });
  return (
    <div className="item-cost-editor">
      <div className="editor-help">
        <strong>Ao usar</strong>
        <span>O botão Usar rola a quantidade e aplica em você ou em outro agente da campanha.</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Choice
          label="Recurso"
          value={value.resource}
          onChange={(resource) =>
            set({
              resource:
                resource === "life" || resource === "sanity" || resource === "effort"
                  ? resource
                  : "",
            })
          }
          options={[
            { value: "", label: "Nenhum" },
            { value: "life", label: "PV" },
            { value: "sanity", label: "Sanidade" },
            { value: "effort", label: "PE" },
          ]}
        />
        <Field
          label="Quantidade (ex.: 2d8+2)"
          value={value.amount}
          onChange={(amount) => set({ amount })}
        />
        <Choice
          label="Tipo"
          value={value.temporary ? "temp" : "cura"}
          onChange={(v) => set({ temporary: v === "temp" })}
          options={[
            { value: "cura", label: "Recupera (até o máximo)" },
            { value: "temp", label: "Pontos temporários" },
          ]}
        />
      </div>
      {value.effects.map((effect, index) => (
        <div className="effect-row" key={index}>
          <Choice
            label="Bônus"
            value={effect.type}
            onChange={(type) =>
              setEffect(index, {
                type: type as ConditionEffect["type"],
                target: type === "dados" ? "todos" : type === "pericia" ? "Reflexos" : "",
              })
            }
            options={[
              { value: "pericia", label: "Numa perícia (±)" },
              { value: "testes", label: "Todos os testes (±)" },
              { value: "dados", label: "Dados (±d20)" },
              { value: "defesa", label: "Defesa (±)" },
              { value: "deslocamento", label: "Deslocamento (±m)" },
            ]}
          />
          {(effect.type === "pericia" || effect.type === "dados") && (
            <Choice
              label="Em"
              value={effect.target || (effect.type === "dados" ? "todos" : "Reflexos")}
              onChange={(target) => setEffect(index, { target })}
              options={[
                ...(effect.type === "dados"
                  ? [
                      { value: "todos", label: "Todos os testes" },
                      ...attributes.map((key) => ({ value: key, label: attributeNames[key] })),
                    ]
                  : []),
                ...skillDefaults.map(([name]) => ({ value: name, label: name })),
              ]}
            />
          )}
          <Field
            label="Valor"
            type="number"
            value={effect.value}
            onChange={(v) =>
              setEffect(index, { value: Math.max(-99, Math.min(99, Math.round(Number(v)) || 0)) })
            }
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Remover bônus"
            onClick={() => set({ effects: value.effects.filter((_, i) => i !== index) })}
          >
            <X size={14} />
          </Button>
        </div>
      ))}
      <div className="grid grid-cols-[auto_1fr] items-end gap-3">
        <Button
          variant="outline"
          size="sm"
          disabled={value.effects.length >= 20}
          onClick={() =>
            set({ effects: [...value.effects, { type: "pericia", target: "Reflexos", value: 2 }] })
          }
        >
          <Plus /> Bônus temporário
        </Button>
        {value.effects.length > 0 && (
          <Field
            label="Duração dos bônus (ex.: 1d4 rodadas, cena)"
            value={value.duration}
            onChange={(duration) => set({ duration })}
          />
        )}
      </div>
    </div>
  );
}

export const sectionOptions: { value: "todos" | ItemSection; label: string }[] = [
  { value: "todos", label: "Tudo" },
  ...itemSections.map((value) => ({ value, label: sectionLabels[value] })),
];
