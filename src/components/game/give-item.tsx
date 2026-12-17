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
import type { Attachment, Character, Item } from "@/lib/game";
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
  const [critical, setCritical] = useState("");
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
    setCritical("");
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
    const item: Item = {
      id: crypto.randomUUID(),
      name: name.trim(),
      kind: choice.kind,
      itemType: choice.itemType,
      equipped: false,
      expression,
      description,
      critical,
      testAttribute: "AGI",
      testBonus: 0,
      defenseBonus: 0,
      cost: 0,
      sanityCost: 0,
      lifeCost: 0,
      quantity: type === "weapon" ? 1 : quantity,
      weight,
      image: "",
      attachments,
      secret,
      newFrom: "",
    };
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
          <div className="grid grid-cols-2 gap-3">
            <Field label="Dano (ex.: 1d8)" value={expression} onChange={setExpression} />
            <Field label="Crítico" value={critical} onChange={setCritical} />
          </div>
        )}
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
