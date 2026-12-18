import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Gift, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { giveItem } from "@/lib/game.functions";
import { validateExpression } from "@/lib/dice";
import {
  blankItem,
  categoryLabels,
  damageTypes,
  type Attachment,
  type Character,
} from "@/lib/game";
import { AttachmentPicker } from "./attachments";
import { Choice, Field } from "./fields";
import { useSession } from "./session";
import { useSignedUrls } from "./signed-urls";

const giftTypes = {
  weapon: { label: "Arma / equipamento de combate", kind: "combate", itemType: "equipment" },
  gear: { label: "Equipamento geral", kind: "inventario", itemType: "equipment" },
  consumable: { label: "Consumível", kind: "inventario", itemType: "consumable" },
  document: { label: "Documento / pista", kind: "inventario", itemType: "document" },
} as const;
type GiftType = keyof typeof giftTypes;

/** Janela do mestre para dar um item a um ou mais agentes da campanha. */
export function GiveItemDialog({
  campaignId,
  characters,
  open,
  onOpenChange,
}: {
  campaignId: string;
  characters: Character[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useSession();
  const give = useServerFn(giveItem);
  const qc = useQueryClient();
  const [type, setType] = useState<GiftType>("document");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [expression, setExpression] = useState("");
  const [threat, setThreat] = useState(20);
  const [multiplier, setMultiplier] = useState(2);
  const [damageType, setDamageType] = useState("");
  const [category, setCategory] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [weight, setWeight] = useState(0);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [secret, setSecret] = useState(false);
  const [targets, setTargets] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const previews = useSignedUrls(attachments.map((file) => file.path));
  function reset() {
    setName("");
    setDescription("");
    setExpression("");
    setThreat(20);
    setMultiplier(2);
    setDamageType("");
    setCategory(0);
    setQuantity(1);
    setWeight(0);
    setAttachments([]);
    setSecret(false);
    setTargets([]);
  }
  function close() {
    // Anexos enviados e não entregues não ficam ocupando espaço.
    if (attachments.length)
      void supabase.storage.from("portraits").remove(attachments.map((file) => file.path));
    reset();
    onOpenChange(false);
  }
  async function submit() {
    const choice = giftTypes[type];
    try {
      if (expression) validateExpression(expression);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Expressão inválida.");
      return;
    }
    const item = blankItem(choice.kind, {
      name: name.trim(),
      itemType: choice.itemType,
      expression,
      description,
      threat,
      multiplier,
      damageType,
      category,
      quantity: type === "weapon" ? 1 : quantity,
      weight,
      attachments,
      secret,
    });
    setBusy(true);
    try {
      const result = await give({ data: { campaign_id: campaignId, targets, item } });
      toast.success(
        result.delivered === 1
          ? `${item.name} entregue.`
          : `${item.name} entregue a ${result.delivered} agentes.`,
      );
      await qc.invalidateQueries({ queryKey: ["campaign", campaignId] });
      reset();
      onOpenChange(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível entregar o item.");
    } finally {
      setBusy(false);
    }
  }
  const allChosen = characters.length > 0 && targets.length === characters.length;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) close();
      }}
    >
      <DialogContent className="editor-modal give-modal">
        <DialogTitle>Dar item</DialogTitle>
        <DialogDescription>
          O item entra direto na ficha de cada agente escolhido, cada um com a sua cópia.
        </DialogDescription>
        <Choice
          label="Tipo"
          value={type}
          onChange={(value) => {
            if (value in giftTypes) setType(value as GiftType);
          }}
          options={Object.entries(giftTypes).map(([value, option]) => ({
            value,
            label: option.label,
          }))}
        />
        <Field label="Nome" value={name} onChange={setName} />
        <label className="field-label">
          Descrição
          <Textarea
            aria-label="Descrição do item"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        {type === "weapon" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Dano (ex.: 1d8)" value={expression} onChange={setExpression} />
              <Choice
                label="Tipo de dano"
                value={damageType}
                onChange={setDamageType}
                options={[
                  { value: "", label: "—" },
                  ...damageTypes.map((value) => ({ value, label: value })),
                ]}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Margem de ameaça (crítico a partir de)"
                type="number"
                value={threat}
                onChange={(v) => setThreat(Math.max(2, Math.min(20, Math.round(Number(v)) || 20)))}
              />
              <Field
                label="Multiplicador do crítico"
                type="number"
                value={multiplier}
                onChange={(v) =>
                  setMultiplier(Math.max(2, Math.min(10, Math.round(Number(v)) || 2)))
                }
              />
            </div>
          </>
        )}
        <Choice
          label="Categoria"
          value={String(category)}
          onChange={(v) => setCategory(Number(v))}
          options={categoryLabels.map((label, value) => ({
            value: String(value),
            label: `Categoria ${label}`,
          }))}
        />
        <div className="grid grid-cols-2 gap-3">
          {type !== "weapon" && (
            <Field
              label="Quantidade"
              type="number"
              value={quantity}
              onChange={(v) => setQuantity(Math.max(0, Math.min(999, Math.round(Number(v)) || 0)))}
            />
          )}
          <Field
            label="Espaços por unidade"
            type="number"
            value={weight}
            onChange={(v) => setWeight(Math.max(0, Math.min(999, Number(v) || 0)))}
          />
        </div>
        <AttachmentPicker
          value={attachments}
          onChange={setAttachments}
          urls={previews}
          userId={user?.id}
          folder="gifts"
          disabled={busy}
        />
        <label className="check-row">
          <input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} />
          Secreto: só quem recebe (e você) vê o item; os colegas não
        </label>
        <fieldset className="give-targets">
          <legend>Para quem</legend>
          <label className="check-row">
            <input
              type="checkbox"
              checked={allChosen}
              onChange={(e) => setTargets(e.target.checked ? characters.map((c) => c.id) : [])}
            />
            Todos os agentes
          </label>
          {characters.map((c) => (
            <label className="check-row" key={c.id}>
              <input
                type="checkbox"
                checked={targets.includes(c.id)}
                onChange={(e) =>
                  setTargets((current) =>
                    e.target.checked ? [...current, c.id] : current.filter((x) => x !== c.id),
                  )
                }
              />
              {c.name}
              <span className="text-muted-foreground"> · {c.sheet.player || "Jogador"}</span>
            </label>
          ))}
        </fieldset>
        <Button
          disabled={busy || !name.trim() || targets.length === 0}
          onClick={() => void submit()}
        >
          {busy ? <LoaderCircle className="animate-spin" /> : <Gift />}
          Entregar {targets.length > 1 ? `a ${targets.length} agentes` : ""}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
