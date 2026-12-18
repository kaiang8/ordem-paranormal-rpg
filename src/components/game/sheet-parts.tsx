import { Backpack, Skull, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NumberInput } from "./fields";
import { EclipseMark } from "./eclipse-mark";
import { isCutout } from "@/lib/images";
import {
  categoryLabels,
  creditLimit,
  criticalTurns,
  currentRank,
  damageTypes,
  itemLimits,
  itemsPerCategory,
  type Character,
  type Sheet,
} from "@/lib/game";

/** Painel do CRIS: prestígio, patente, crédito, limite de itens por categoria e carga. */
export function InventoryStatus({
  sheet,
  load,
  capacity,
}: {
  sheet: Sheet;
  load: number;
  capacity: number;
}) {
  const rank = currentRank(sheet);
  const limits = itemLimits(sheet);
  const counts = itemsPerCategory(sheet);
  const over = counts.some((count, index) => count > (limits[index] ?? 0));
  return (
    <div className="inventory-status">
      <div className="inventory-status-top">
        <span>
          <small>Prestígio</small>
          <strong>{sheet.prestige}</strong>
        </span>
        <span>
          <small>Patente</small>
          <strong>{rank.name}</strong>
        </span>
        <span>
          <small>Crédito</small>
          <strong>{creditLimit(sheet)}</strong>
        </span>
        <span
          className={load > capacity ? "over" : ""}
          title="5 espaços por ponto de Força (2 com Força 0), mais bônus"
        >
          <small>
            <Backpack size={11} /> Carga
          </small>
          <strong>
            {load} / {capacity}
          </strong>
        </span>
      </div>
      <table className="category-table">
        <thead>
          <tr>
            <th scope="col">Categoria</th>
            {categoryLabels.slice(1).map((label) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Limite</th>
            {limits.map((value, index) => (
              <td key={index}>{value}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">No inventário</th>
            {counts.map((value, index) => (
              <td key={index} className={value > (limits[index] ?? 0) ? "over" : ""}>
                {value}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      {(over || load > capacity) && (
        <p className="inventory-warning">
          {[over ? "Itens acima do limite da patente" : "", load > capacity ? "Sobrecarregado" : ""]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </div>
  );
}

/** Morrendo (PV 0) ou Enlouquecendo (SAN 0): marca os turnos até o limite. */
export function CriticalState({
  kind,
  turns,
  editable,
  onChange,
}: {
  kind: "life" | "sanity";
  turns: number;
  editable: boolean;
  onChange: (turns: number) => void;
}) {
  const life = kind === "life";
  const done = turns >= criticalTurns;
  const Icon = life ? Skull : BrainCircuit;
  return (
    <div className={`critical-state ${kind} ${done ? "done" : ""}`} role="status">
      <Icon size={15} />
      <div>
        <strong>{life ? "Morrendo" : "Enlouquecendo"}</strong>
        <small>
          {done
            ? life
              ? "3 turnos: o agente morre."
              : "3 turnos: o agente enlouquece de vez."
            : `Turno ${turns} de ${criticalTurns} nesta cena`}
        </small>
      </div>
      <span className="turn-pips" aria-hidden="true">
        {Array.from({ length: criticalTurns }, (_, index) => (
          <span key={index} className={index < turns ? "on" : ""} />
        ))}
      </span>
      {editable && (
        <span className="critical-actions">
          <Button
            size="sm"
            variant="outline"
            disabled={done}
            onClick={() => onChange(Math.min(criticalTurns, turns + 1))}
          >
            +1 turno
          </Button>
          <Button size="sm" variant="ghost" disabled={turns === 0} onClick={() => onChange(0)}>
            Zerar
          </Button>
        </span>
      )}
    </div>
  );
}

export function ResistanceChips({ values }: { values: Record<string, number> }) {
  const entries = Object.entries(values);
  if (entries.length === 0) return null;
  return (
    <div className="resistance-chips" aria-label="Resistências a dano">
      <span className="field-caption">RESISTÊNCIAS</span>
      {entries.map(([type, value]) => (
        <span key={type} className="resistance-chip">
          {type} <strong>{value}</strong>
        </span>
      ))}
    </div>
  );
}

/** Editor de resistência por tipo de dano (deixe 0 para não ter). */
export function ResistanceEditor({
  value,
  onChange,
  disabled = false,
}: {
  value: Record<string, number>;
  onChange: (value: Record<string, number>) => void;
  disabled?: boolean;
}) {
  return (
    <div className="resistance-editor">
      {damageTypes.map((type) => (
        <label key={type}>
          <span>{type}</span>
          <NumberInput
            min={0}
            max={999}
            disabled={disabled}
            value={value[type] ?? 0}
            onValueChange={(text) => {
              const amount = Math.max(0, Math.min(999, Math.round(Number(text)) || 0));
              const next = { ...value };
              if (amount > 0) next[type] = amount;
              else delete next[type];
              onChange(next);
            }}
          />
        </label>
      ))}
    </div>
  );
}

/** Miniatura do retrato do agente (ou o símbolo do Eclipse quando não tem). */
export function AgentThumb({ character, url }: { character: Character; url: string }) {
  return (
    <span
      className={`agent-thumb ${url && isCutout(character.sheet.portrait) ? "cutout" : ""}`}
      aria-hidden="true"
    >
      {url ? <img src={url} alt="" /> : <EclipseMark size={30} strokeWidth={1} />}
    </span>
  );
}
