import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  applyCondition,
  deleteCondition,
  removeCondition,
  saveCondition,
} from "@/lib/game.functions";
import { conditionsQuery } from "@/lib/game.queries";
import {
  attributes,
  attributeNames,
  describeEffect,
  skillDefaults,
  type AppliedCondition,
  type Condition,
  type ConditionEffect,
} from "@/lib/game";
import { Choice, Field } from "./fields";
import { useSession } from "./session";

/** Etiquetas das condições aplicadas; o mestre pode tirar com o ×. */
export function ConditionChips({
  applied,
  onRemove,
  round,
}: {
  applied: AppliedCondition[];
  onRemove?: (entry: AppliedCondition) => void;
  round?: number | null;
}) {
  if (applied.length === 0) return null;
  return (
    <span className="condition-chips">
      {applied.map((entry) => {
        const left =
          entry.duration_rounds !== null && round
            ? entry.duration_rounds - (round - (entry.applied_round ?? round))
            : null;
        const effects = entry.snapshot.effects.map(describeEffect).join(" · ");
        return (
          <span
            key={entry.id}
            className="condition-chip"
            title={[entry.snapshot.description, effects, entry.note].filter(Boolean).join("\n\n")}
          >
            {entry.snapshot.name}
            {left !== null && <small>{left} rd</small>}
            {onRemove && (
              <button
                type="button"
                aria-label={`Remover ${entry.snapshot.name}`}
                onClick={() => onRemove(entry)}
              >
                <X size={11} />
              </button>
            )}
          </span>
        );
      })}
    </span>
  );
}

export function useRemoveCondition(campaignId: string) {
  const remove = useServerFn(removeCondition);
  const qc = useQueryClient();
  return async (entry: AppliedCondition) => {
    try {
      await remove({ data: { id: entry.id } });
      await qc.invalidateQueries({ queryKey: ["applied-conditions", campaignId] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível remover.");
    }
  };
}

const effectTypes: { value: ConditionEffect["type"]; label: string }[] = [
  { value: "dados", label: "Dados (±d20)" },
  { value: "testes", label: "Todos os testes (±)" },
  { value: "pericia", label: "Uma perícia (±)" },
  { value: "defesa", label: "Defesa (±)" },
  { value: "deslocamento", label: "Deslocamento (±m)" },
];

function EffectsEditor({
  value,
  onChange,
}: {
  value: ConditionEffect[];
  onChange: (value: ConditionEffect[]) => void;
}) {
  const update = (index: number, patch: Partial<ConditionEffect>) =>
    onChange(value.map((effect, i) => (i === index ? { ...effect, ...patch } : effect)));
  return (
    <div className="effects-editor">
      {value.map((effect, index) => (
        <div className="effect-row" key={index}>
          <Choice
            label="Efeito"
            value={effect.type}
            onChange={(type) =>
              update(index, {
                type: type as ConditionEffect["type"],
                target: type === "dados" ? "todos" : type === "pericia" ? "Percepção" : "",
              })
            }
            options={effectTypes}
          />
          {effect.type === "dados" && (
            <Choice
              label="Em"
              value={effect.target || "todos"}
              onChange={(target) => update(index, { target })}
              options={[
                { value: "todos", label: "Todos os testes" },
                { value: "ataque", label: "Testes de ataque" },
                ...attributes.map((key) => ({ value: key, label: attributeNames[key] })),
                ...skillDefaults.map(([name]) => ({ value: name, label: name })),
              ]}
            />
          )}
          {effect.type === "pericia" && (
            <Choice
              label="Perícia"
              value={effect.target}
              onChange={(target) => update(index, { target })}
              options={skillDefaults.map(([name]) => ({ value: name, label: name }))}
            />
          )}
          <Field
            label="Valor"
            type="number"
            value={effect.value}
            onChange={(v) =>
              update(index, { value: Math.max(-99, Math.min(99, Math.round(Number(v)) || 0)) })
            }
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Remover efeito"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        disabled={value.length >= 20}
        onClick={() => onChange([...value, { type: "dados", target: "todos", value: -1 }])}
      >
        <Plus /> Adicionar efeito
      </Button>
    </div>
  );
}

type Draft = { id?: string; name: string; description: string; effects: ConditionEffect[] };

/** Biblioteca de condições, compartilhada por todos os usuários. */
export function ConditionLibraryDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useSession();
  const { data: conditions = [], isLoading } = useQuery({ ...conditionsQuery(), enabled: open });
  const save = useServerFn(saveCondition);
  const remove = useServerFn(deleteCondition);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const editingOther =
    !!draft?.id && conditions.find((c) => c.id === draft.id)?.owner_id !== user?.id;
  const filtered = conditions.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  async function submit() {
    if (!draft) return;
    setBusy(true);
    try {
      await save({ data: draft });
      await qc.invalidateQueries({ queryKey: ["conditions"] });
      toast.success(editingOther ? "Cópia salva na biblioteca." : "Condição salva.");
      setDraft(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  async function destroy(condition: Condition) {
    if (!window.confirm(`Excluir "${condition.name}" da biblioteca?`)) return;
    try {
      await remove({ data: { id: condition.id } });
      await qc.invalidateQueries({ queryKey: ["conditions"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível excluir.");
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setDraft(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="editor-modal library-modal">
        <DialogTitle>
          {draft ? (draft.id ? "Editar condição" : "Nova condição") : "Condições"}
        </DialogTitle>
        <DialogDescription>
          {draft
            ? editingOther
              ? "Esta condição é de outra pessoa: ao salvar, vira uma cópia sua e a original não muda."
              : "Os efeitos entram nos testes, na Defesa e no deslocamento de quem estiver com ela."
            : "Biblioteca compartilhada por todas as mesas. Qualquer pessoa pode adicionar; só o mestre aplica e remove nas campanhas dele."}
        </DialogDescription>
        {draft ? (
          <>
            <Field
              label="Nome"
              value={draft.name}
              onChange={(name) => setDraft({ ...draft, name })}
            />
            <label className="field-label">
              Descrição
              <Textarea
                aria-label="Descrição"
                className="min-h-24"
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              />
            </label>
            <EffectsEditor
              value={draft.effects}
              onChange={(effects) => setDraft({ ...draft, effects })}
            />
            <div className="flex gap-2">
              <Button disabled={busy || !draft.name.trim()} onClick={() => void submit()}>
                {busy ? <LoaderCircle className="animate-spin" /> : null}
                {editingOther ? "Salvar como cópia" : "Salvar condição"}
              </Button>
              <Button variant="ghost" onClick={() => setDraft(null)}>
                Voltar
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="flex gap-2">
              <Input
                aria-label="Buscar condição"
                placeholder="Buscar condição..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button onClick={() => setDraft({ name: "", description: "", effects: [] })}>
                <Plus /> Nova
              </Button>
            </div>
            <div className="library-list">
              {isLoading ? (
                <LoaderCircle className="animate-spin" />
              ) : filtered.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  {conditions.length === 0
                    ? "Nenhuma condição cadastrada ainda. Crie a primeira."
                    : "Nada encontrado."}
                </p>
              ) : (
                filtered.map((condition) => {
                  const mine = condition.owner_id === user?.id;
                  return (
                    <div className="library-row" key={condition.id}>
                      <div>
                        <strong>{condition.name}</strong>
                        <span>
                          {condition.effects.map(describeEffect).join(" · ") ||
                            "Sem efeito automático"}
                          {mine ? " · sua" : condition.owner_id === "livro" ? " · livro" : ""}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={mine ? "Editar" : "Copiar e editar"}
                        aria-label={`${mine ? "Editar" : "Copiar e editar"} ${condition.name}`}
                        onClick={() =>
                          setDraft({
                            id: condition.id,
                            name: condition.name,
                            description: condition.description,
                            effects: condition.effects,
                          })
                        }
                      >
                        {mine ? <Pencil size={14} /> : <Copy size={14} />}
                      </Button>
                      {mine && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          aria-label={`Excluir ${condition.name}`}
                          onClick={() => void destroy(condition)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export type ConditionTarget = { name: string; character_id?: string; combatant_id?: string };

/** Mestre aplica uma condição da biblioteca num agente ou participante do combate. */
export function ApplyConditionDialog({
  campaignId,
  target,
  inCombat,
  onClose,
}: {
  campaignId: string;
  target: ConditionTarget | null;
  inCombat: boolean;
  onClose: () => void;
}) {
  const { data: conditions = [], isLoading } = useQuery({
    ...conditionsQuery(),
    enabled: target !== null,
  });
  const apply = useServerFn(applyCondition);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState("");
  const [rounds, setRounds] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [library, setLibrary] = useState(false);
  const filtered = useMemo(
    () => conditions.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase())),
    [conditions, search],
  );
  function close() {
    setChosen("");
    setRounds("");
    setNote("");
    setSearch("");
    onClose();
  }
  async function submit() {
    if (!target || !chosen) return;
    setBusy(true);
    try {
      const duration = Math.round(Number(rounds));
      await apply({
        data: {
          campaign_id: campaignId,
          condition_id: chosen,
          duration_rounds: inCombat && duration > 0 ? Math.min(999, duration) : null,
          note: note.trim(),
          ...(target.character_id ? { character_id: target.character_id } : {}),
          ...(target.combatant_id ? { combatant_id: target.combatant_id } : {}),
        },
      });
      await qc.invalidateQueries({ queryKey: ["applied-conditions", campaignId] });
      toast.success("Condição aplicada.");
      close();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível aplicar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Dialog
        open={target !== null && !library}
        onOpenChange={(next) => {
          if (!next && !busy) close();
        }}
      >
        <DialogContent className="editor-modal library-modal">
          <DialogTitle>Condição em {target?.name}</DialogTitle>
          <DialogDescription>
            Fica até você remover
            {inCombat ? ", ou pelo número de rodadas que escolher" : ""}. Só você pode tirar.
          </DialogDescription>
          <div className="flex gap-2">
            <Input
              aria-label="Buscar condição"
              placeholder="Buscar condição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="outline" onClick={() => setLibrary(true)}>
              Biblioteca
            </Button>
          </div>
          <div className="library-list pickable" role="radiogroup" aria-label="Condições">
            {isLoading ? (
              <LoaderCircle className="animate-spin" />
            ) : filtered.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Nenhuma condição. Abra a biblioteca para cadastrar.
              </p>
            ) : (
              filtered.map((condition) => (
                <button
                  type="button"
                  role="radio"
                  aria-checked={chosen === condition.id}
                  key={condition.id}
                  className={`library-row ${chosen === condition.id ? "chosen" : ""}`}
                  onClick={() => setChosen(condition.id)}
                >
                  <div>
                    <strong>{condition.name}</strong>
                    <span>
                      {condition.effects.map(describeEffect).join(" · ") || "Sem efeito automático"}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
          <div className="grid grid-cols-[130px_1fr] gap-3">
            {inCombat ? (
              <Field
                label="Rodadas (vazio = até remover)"
                type="number"
                value={rounds}
                onChange={setRounds}
              />
            ) : (
              <span />
            )}
            <Field label="Observação (opcional)" value={note} onChange={setNote} />
          </div>
          <Button disabled={busy || !chosen} onClick={() => void submit()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Plus />}
            Aplicar condição
          </Button>
        </DialogContent>
      </Dialog>
      <ConditionLibraryDialog open={library} onOpenChange={setLibrary} />
    </>
  );
}
