import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Dices,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Plus,
  Skull,
  Swords,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { acceptedImageTypes, isCutout, maxSourceImageBytes } from "@/lib/images";
import { ImageCropDialog, portraitShapes } from "./image-crop";
import { useSignedUrls } from "./signed-urls";
import { useSession } from "./session";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { deleteCreature, saveCreature } from "@/lib/game.functions";
import { creaturesQuery } from "@/lib/game.queries";
import {
  attributeExpression,
  attributeNames,
  attributes,
  creatureDataSchema,
  criticalDamage,
  damageTypes,
  ritualElements,
  type Creature,
  type CreatureAttack,
  type CreatureData,
  type RollBonus,
} from "@/lib/game";
import { Choice, Field, NumberInput } from "./fields";
import { ResistanceChips, ResistanceEditor } from "./sheet-parts";

export type CreatureRoll = (
  label: string,
  expression: string,
  bonuses?: RollBonus[],
  threat?: number,
) => void;

const clampInt = (value: string, min: number, max: number, fallback = 0) =>
  Math.max(min, Math.min(max, Math.round(Number(value)) || fallback));

/** Ficha resumida da criatura, com botões de rolagem (só o mestre vê). */
export function CreatureStatBlock({
  data,
  name,
  onRoll,
}: {
  data: CreatureData;
  name: string;
  onRoll: CreatureRoll;
}) {
  const tests = [
    ["Iniciativa", "AGI", data.initiative],
    ["Percepção", "PRE", data.perception],
    ["Fortitude", "VIG", data.fortitude],
    ["Reflexos", "AGI", data.reflexes],
    ["Vontade", "PRE", data.will],
  ] as const;
  return (
    <div className="creature-block">
      <p className="creature-line">
        {[
          data.kind,
          data.element,
          data.vd ? `VD ${data.vd}` : "",
          `Defesa ${data.defense}`,
          `Desl. ${data.movement}`,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <div className="creature-attributes" role="group" aria-label={`Atributos de ${name}`}>
        {attributes.map((key) => (
          <button
            type="button"
            key={key}
            className={`attr-${key}`}
            title={`Rolar ${attributeNames[key]}`}
            onClick={() =>
              onRoll(`${name} · ${attributeNames[key]}`, attributeExpression(data.attributes[key]))
            }
          >
            <strong>{data.attributes[key]}</strong>
            <span>{key}</span>
          </button>
        ))}
      </div>
      <div className="creature-tests">
        {tests.map(([label, attr, bonus]) => (
          <button
            type="button"
            key={label}
            onClick={() =>
              onRoll(
                `${name} · ${label}`,
                attributeExpression(data.attributes[attr], bonus),
                bonus ? [{ label, value: bonus }] : [],
              )
            }
          >
            {label} {bonus >= 0 ? "+" : ""}
            {bonus}
          </button>
        ))}
      </div>
      {data.attacks.length > 0 && (
        <div className="creature-attacks">
          {data.attacks.map((attack) => (
            <div key={attack.id} className="creature-attack">
              <span>
                <strong>{attack.name}</strong> · {attack.dice}d20{attack.bonus >= 0 ? "+" : ""}
                {attack.bonus}
                {attack.damage
                  ? ` · ${attack.damage}${attack.damageType ? ` ${attack.damageType}` : ""}`
                  : ""}
                {` · ${attack.threat}${attack.threat < 20 ? "–20" : ""}/x${attack.multiplier}`}
              </span>
              <Button
                variant="ghost"
                size="icon"
                title={`Ataque: ${attack.name}`}
                aria-label={`Ataque ${attack.name} de ${name}`}
                onClick={() =>
                  onRoll(
                    `${name} · ${attack.name}`,
                    attributeExpression(attack.dice, attack.bonus),
                    attack.bonus ? [{ label: "Ataque", value: attack.bonus }] : [],
                    attack.threat,
                  )
                }
              >
                <Swords size={14} />
              </Button>
              {attack.damage && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    title={`Dano: ${attack.damage}`}
                    aria-label={`Dano ${attack.name} de ${name}`}
                    onClick={() => onRoll(`${name} · dano de ${attack.name}`, attack.damage)}
                  >
                    <Dices size={14} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="crit-damage-button"
                    title={`Dano crítico: ${criticalDamage(attack.damage, attack.multiplier)}`}
                    aria-label={`Dano crítico ${attack.name} de ${name}`}
                    onClick={() =>
                      onRoll(
                        `${name} · dano crítico de ${attack.name}`,
                        criticalDamage(attack.damage, attack.multiplier),
                      )
                    }
                  >
                    <Dices size={14} />
                    <small>×{attack.multiplier}</small>
                  </Button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      <ResistanceChips values={data.resistances} />
      {(data.vulnerabilities || data.immunities) && (
        <p className="creature-line">
          {data.vulnerabilities && <>Vulnerável: {data.vulnerabilities}. </>}
          {data.immunities && <>Imune: {data.immunities}.</>}
        </p>
      )}
      {data.presenceDc > 0 && (
        <p className="creature-line">
          Presença perturbadora: DT {data.presenceDc}
          {data.presenceDamage ? `, ${data.presenceDamage} mental` : ""}
          {data.presenceNex ? `, imune com NEX ${data.presenceNex}%` : ""}
        </p>
      )}
      {data.abilities && <p className="creature-abilities">{data.abilities}</p>}
    </div>
  );
}

function blankAttack(): CreatureAttack {
  return {
    id: crypto.randomUUID(),
    name: "Ataque",
    dice: 1,
    bonus: 0,
    damage: "1d6",
    damageType: "",
    threat: 20,
    multiplier: 2,
  };
}

function CreatureEditor({
  initial,
  onDone,
}: {
  initial: { id?: string; name: string; image: string; data: CreatureData };
  onDone: () => void;
}) {
  const save = useServerFn(saveCreature);
  const qc = useQueryClient();
  const { user } = useSession();
  const [name, setName] = useState(initial.name);
  const [image, setImage] = useState(initial.image);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const imageUrls = useSignedUrls([image]);
  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!acceptedImageTypes.includes(file.type) || file.size > maxSourceImageBytes) {
      toast.error("Use JPG, PNG ou WebP de até 15 MB.");
      return;
    }
    setCropFile(file);
  }
  async function upload({ blob, transparent }: { blob: Blob; transparent: boolean }) {
    if (!user) return;
    const path = `${user.id}/creatures/${crypto.randomUUID()}${transparent ? "-alpha" : ""}`;
    const { error } = await supabase.storage
      .from("portraits")
      .upload(path, blob, { contentType: blob.type });
    if (error) {
      toast.error("Não foi possível enviar a imagem.");
      return;
    }
    setImage(path);
    setCropFile(null);
  }
  const [data, setData] = useState(initial.data);
  const [busy, setBusy] = useState(false);
  const set = (patch: Partial<CreatureData>) => setData((current) => ({ ...current, ...patch }));
  const setAttack = (id: string, patch: Partial<CreatureAttack>) =>
    set({ attacks: data.attacks.map((a) => (a.id === id ? { ...a, ...patch } : a)) });
  async function submit() {
    setBusy(true);
    try {
      await save({
        data: { ...(initial.id ? { id: initial.id } : {}), name: name.trim(), image, data },
      });
      await qc.invalidateQueries({ queryKey: ["creatures"] });
      toast.success("Criatura salva.");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="item-photo-field">
        <CreatureThumb path={image} url={imageUrls[image] ?? ""} size={72} />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <label>
              <ImagePlus /> {image ? "Trocar imagem" : "Adicionar imagem"}
              <input type="file" accept={acceptedImageTypes.join(",")} hidden onChange={pick} />
            </label>
          </Button>
          {image && (
            <Button variant="ghost" size="sm" onClick={() => setImage("")}>
              <X /> Tirar imagem
            </Button>
          )}
        </div>
      </div>
      <ImageCropDialog
        file={cropFile}
        title="Enquadrar imagem da criatura"
        shapes={portraitShapes}
        onCancel={() => setCropFile(null)}
        onConfirm={upload}
      />
      <div className="grid grid-cols-[1fr_90px] gap-3">
        <Field label="Nome" value={name} onChange={setName} />
        <Field
          label="VD"
          type="number"
          value={data.vd}
          onChange={(v) => set({ vd: clampInt(v, 0, 999) })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Tipo (ex.: criatura de Sangue)"
          value={data.kind}
          onChange={(kind) => set({ kind })}
        />
        <Choice
          label="Elemento"
          value={data.element}
          onChange={(element) => set({ element })}
          options={[
            { value: "", label: "—" },
            ...ritualElements.map((value) => ({ value, label: value })),
            { value: "Varia", label: "Varia" },
          ]}
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field
          label="PV"
          type="number"
          value={data.life}
          onChange={(v) => set({ life: clampInt(v, 0, 99999) })}
        />
        <Field
          label="Defesa"
          type="number"
          value={data.defense}
          onChange={(v) => set({ defense: clampInt(v, 0, 999) })}
        />
        <Field
          label="Deslocamento"
          value={data.movement}
          onChange={(movement) => set({ movement })}
        />
      </div>
      <div className="grid grid-cols-5 gap-2">
        {attributes.map((key) => (
          <Field
            key={key}
            label={key}
            type="number"
            value={data.attributes[key]}
            onChange={(v) => set({ attributes: { ...data.attributes, [key]: clampInt(v, 0, 10) } })}
          />
        ))}
      </div>
      <div className="grid grid-cols-5 gap-2">
        {(
          [
            ["initiative", "Iniciativa"],
            ["perception", "Percepção"],
            ["fortitude", "Fortitude"],
            ["reflexes", "Reflexos"],
            ["will", "Vontade"],
          ] as const
        ).map(([key, label]) => (
          <Field
            key={key}
            label={label}
            type="number"
            value={data[key]}
            onChange={(v) => set({ [key]: clampInt(v, -99, 99) })}
          />
        ))}
      </div>
      <div className="editor-help">
        <strong>Ataques</strong>
        <span>Dados de d20 do teste, bônus, dano e crítico.</span>
      </div>
      {data.attacks.map((attack) => (
        <div className="creature-attack-editor" key={attack.id}>
          <Field
            label="Nome"
            value={attack.name}
            onChange={(v) => setAttack(attack.id, { name: v })}
          />
          <Field
            label="d20"
            type="number"
            value={attack.dice}
            onChange={(v) => setAttack(attack.id, { dice: clampInt(v, 0, 10, 1) })}
          />
          <Field
            label="Bônus"
            type="number"
            value={attack.bonus}
            onChange={(v) => setAttack(attack.id, { bonus: clampInt(v, -99, 99) })}
          />
          <Field
            label="Dano"
            value={attack.damage}
            onChange={(v) => setAttack(attack.id, { damage: v })}
          />
          <Choice
            label="Tipo"
            value={attack.damageType}
            onChange={(v) => setAttack(attack.id, { damageType: v })}
            options={[
              { value: "", label: "—" },
              ...damageTypes.map((value) => ({ value, label: value })),
            ]}
          />
          <Field
            label="Margem"
            type="number"
            value={attack.threat}
            onChange={(v) => setAttack(attack.id, { threat: clampInt(v, 2, 20, 20) })}
          />
          <Field
            label="×"
            type="number"
            value={attack.multiplier}
            onChange={(v) => setAttack(attack.id, { multiplier: clampInt(v, 2, 10, 2) })}
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remover ${attack.name}`}
            onClick={() => set({ attacks: data.attacks.filter((a) => a.id !== attack.id) })}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        disabled={data.attacks.length >= 12}
        onClick={() => set({ attacks: [...data.attacks, blankAttack()] })}
      >
        <Plus /> Adicionar ataque
      </Button>
      <details className="editor-details" open={Object.keys(data.resistances).length > 0}>
        <summary>Resistências a dano</summary>
        <ResistanceEditor
          value={data.resistances}
          onChange={(resistances) => set({ resistances })}
        />
      </details>
      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Vulnerabilidades"
          value={data.vulnerabilities}
          onChange={(vulnerabilities) => set({ vulnerabilities })}
        />
        <Field
          label="Imunidades"
          value={data.immunities}
          onChange={(immunities) => set({ immunities })}
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field
          label="Presença perturbadora: DT"
          type="number"
          value={data.presenceDc}
          onChange={(v) => set({ presenceDc: clampInt(v, 0, 99) })}
        />
        <Field
          label="Dano mental"
          value={data.presenceDamage}
          onChange={(presenceDamage) => set({ presenceDamage })}
        />
        <Field
          label="NEX imune (%)"
          type="number"
          value={data.presenceNex}
          onChange={(v) => set({ presenceNex: clampInt(v, 0, 99) })}
        />
      </div>
      <label className="field-label">
        Habilidades e ações
        <Textarea
          aria-label="Habilidades e ações"
          className="min-h-28"
          value={data.abilities}
          onChange={(e) => set({ abilities: e.target.value })}
        />
      </label>
      <label className="field-label">
        Anotações do mestre
        <Textarea
          aria-label="Anotações do mestre"
          value={data.notes}
          onChange={(e) => set({ notes: e.target.value })}
        />
      </label>
      <div className="flex gap-2">
        <Button disabled={busy || !name.trim()} onClick={() => void submit()}>
          {busy ? <LoaderCircle className="animate-spin" /> : null}
          Salvar criatura
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Voltar
        </Button>
      </div>
    </>
  );
}

/** Biblioteca de criaturas do mestre (só ele vê). */
export function CreatureLibraryDialog({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Com combate ativo: coloca N cópias da criatura no combate. */
  onAdd?: (creature: Creature, count: number) => Promise<void>;
}) {
  const { data: creatures = [], isLoading } = useQuery({ ...creaturesQuery(), enabled: open });
  const remove = useServerFn(deleteCreature);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<{
    id?: string;
    name: string;
    image: string;
    data: CreatureData;
  } | null>(null);
  const thumbs = useSignedUrls(open ? creatures.map((c) => c.image) : []);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [adding, setAdding] = useState<string | null>(null);
  const filtered = creatures.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  async function destroy(creature: Creature) {
    if (!window.confirm(`Excluir "${creature.name}"? Quem já está em combate continua lá.`)) return;
    try {
      await remove({ data: { id: creature.id } });
      await qc.invalidateQueries({ queryKey: ["creatures"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível excluir.");
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setEditing(null);
        onOpenChange(next);
      }}
    >
      <DialogContent className="editor-modal library-modal wide">
        <DialogTitle>
          {editing ? (editing.id ? `Editar ${editing.name}` : "Nova criatura") : "Criaturas"}
        </DialogTitle>
        <DialogDescription>
          {editing
            ? "Ficha resumida: o que você precisa para rolar e controlar a criatura em combate."
            : "Sua biblioteca de criaturas. Só você vê; os jogadores veem apenas o nome no combate."}
        </DialogDescription>
        {editing ? (
          <CreatureEditor initial={editing} onDone={() => setEditing(null)} />
        ) : (
          <>
            <div className="flex gap-2">
              <Input
                aria-label="Buscar criatura"
                placeholder="Buscar criatura..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Button
                onClick={() =>
                  setEditing({ name: "", image: "", data: creatureDataSchema.parse({}) })
                }
              >
                <Plus /> Nova
              </Button>
            </div>
            <div className="library-list">
              {isLoading ? (
                <LoaderCircle className="animate-spin" />
              ) : filtered.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  {creatures.length === 0
                    ? "Nenhuma criatura ainda. Crie a primeira."
                    : "Nada encontrado."}
                </p>
              ) : (
                filtered.map((creature) => (
                  <div className="library-row" key={creature.id}>
                    <CreatureThumb path={creature.image} url={thumbs[creature.image] ?? ""} />
                    <div>
                      <strong>{creature.name}</strong>
                      <span>
                        {[
                          creature.data.element,
                          creature.data.vd ? `VD ${creature.data.vd}` : "",
                          `PV ${creature.data.life}`,
                          `Defesa ${creature.data.defense}`,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                    {onAdd && (
                      <span className="library-add">
                        <NumberInput
                          min={1}
                          max={20}
                          aria-label={`Quantidade de ${creature.name}`}
                          value={counts[creature.id] ?? 1}
                          onValueChange={(text) =>
                            setCounts({
                              ...counts,
                              [creature.id]: clampInt(text, 1, 20, 1),
                            })
                          }
                        />
                        <Button
                          size="sm"
                          disabled={adding !== null}
                          onClick={async () => {
                            setAdding(creature.id);
                            try {
                              await onAdd(creature, counts[creature.id] ?? 1);
                            } finally {
                              setAdding(null);
                            }
                          }}
                        >
                          {adding === creature.id ? (
                            <LoaderCircle className="animate-spin" />
                          ) : (
                            <Swords />
                          )}
                          Ao combate
                        </Button>
                      </span>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Editar ${creature.name}`}
                      onClick={() =>
                        setEditing({
                          id: creature.id,
                          name: creature.name,
                          image: creature.image,
                          data: creature.data,
                        })
                      }
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive"
                      aria-label={`Excluir ${creature.name}`}
                      onClick={() => void destroy(creature)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Miniatura da criatura (ou uma caveira quando não tem imagem). */
export function CreatureThumb({
  path,
  url,
  size = 44,
}: {
  path: string;
  url: string;
  size?: number;
}) {
  return (
    <span
      className={`creature-thumb ${url && isCutout(path) ? "cutout" : ""}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {url ? <img src={url} alt="" /> : <Skull size={Math.round(size * 0.45)} />}
    </span>
  );
}
