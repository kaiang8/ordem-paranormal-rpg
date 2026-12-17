import { useEffect, useRef, useState, Suspense, Fragment } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  Download,
  Eye,
  Pencil,
  Plus,
  Minus,
  Dices,
  Heart,
  Brain,
  Zap,
  Shield,
  Footprints,
  Trash2,
  Check,
  LoaderCircle,
  Camera,
  ChevronDown,
  Lock,
  Users,
  ScrollText,
  Package,
  Swords,
  Sparkles,
  BookOpen,
  RotateCcw,
  Gift,
  Bell,
  FileText,
  Send,
  X,
  Calculator,
  TimerReset,
  ShieldCheck,
  Backpack,
  Play,
} from "lucide-react";
import { EclipseMark } from "./eclipse-mark";
import { SkillBadge } from "./skill-icons";
import { DiceToggle, useDiceRoll } from "./dice-overlay";
import sealArt from "@/assets/attribute-seal.webp";
import { ImageCropDialog, portraitShapes, itemShapes } from "./image-crop";
import { useSignedUrls } from "./signed-urls";
import { acceptedImageTypes, maxSourceImageBytes, isCutout } from "@/lib/images";
/** Centro de cada selo na arte do painel de atributos (em % da imagem). */
const sealSlots = [
  { key: "AGI", left: 49.95, top: 17.15 },
  { key: "FOR", left: 17.83, top: 42.11 },
  { key: "INT", left: 82.14, top: 42.14 },
  { key: "PRE", left: 29.39, top: 77.66 },
  { key: "VIG", left: 70.59, top: 77.68 },
] as const;
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  characterQuery,
  campaignsQuery,
  campaignQuery,
  rollsQuery,
  itemUsesQuery,
} from "@/lib/game.queries";
import {
  saveCharacter,
  saveCharacterResources,
  deleteCharacter,
  createRoll,
  createMasterRoll,
  useCharacterItem,
  offerItem,
  incomingOffers,
  respondOffer,
  removeCharacterItem,
} from "@/lib/game.functions";
import { AttachmentPicker, DocumentViewer, useItemFiles } from "./attachments";
import {
  attributes,
  attributeNames,
  attributeExpression,
  clampResource,
  exportCharacter,
  exampleCharacter,
  applyAutomaticRules,
  automaticDefense,
  mergeOwnerSheet,
  trainingDegrees,
  trainingLabel,
  isDefaultSkill,
  effortLimitPerTurn,
  carryCapacity,
  carriedLoad,
  effectiveAttribute,
  isEquipment,
  isUsableItem,
  itemCosts,
  canUseItem,
  consumeItem,
  classOptions,
  type Character,
  type Campaign,
  type Sheet,
  type Item,
  type GameRoll,
  type ItemUse,
  type ResourceCosts,
  type Attribute,
  type RollBonus,
  defaultSkillAttribute,
  skillRollBonuses,
} from "@/lib/game";
import { validateExpression, rollDice } from "@/lib/dice";
import { supabase } from "@/integrations/supabase/client";
import { Field, Choice } from "./fields";
import { useSession } from "./session";
import { useGameRealtime } from "./realtime";
export function CharacterPage({ id }: { id: string }) {
  const { data } = useSuspenseQuery(characterQuery(id));
  const { data: campaigns } = useSuspenseQuery(campaignsQuery());
  return <CharacterSheet key={data.id} initial={data} campaigns={campaigns} />;
}
export function ExampleSheet() {
  return <CharacterSheet initial={exampleCharacter()} campaigns={[]} example />;
}
function CharacterSheet({
  initial,
  campaigns,
  example = false,
}: {
  initial: Character;
  campaigns: Campaign[];
  example?: boolean;
}) {
  const [ch, setCh] = useState(initial);
  const [tab, setTab] = useState<Item["kind"] | "descricao">("combate");
  const [edit, setEdit] = useState(false);
  const [item, setItem] = useState<Item | null>(null);
  const [skillSearch, setSkillSearch] = useState("");
  const [expression, setExpression] = useState("1d20");
  const [audience, setAudience] = useState<"all" | "private">("private");
  const [status, setStatus] = useState("");
  const [portrait, setPortrait] = useState("");
  const [rolling, setRolling] = useState(false);
  const [exampleRolls, setExampleRolls] = useState<GameRoll[]>([]);
  const [exampleUses, setExampleUses] = useState<ItemUse[]>([]);
  const [usingItem, setUsingItem] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [temporaryOpen, setTemporaryOpen] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [documentItem, setDocumentItem] = useState<Item | null>(null);
  const [giveItem, setGiveItem] = useState<Item | null>(null);
  const [giveTo, setGiveTo] = useState("");
  const [giveQuantity, setGiveQuantity] = useState(1);
  const [giveSecret, setGiveSecret] = useState(false);
  const [busyTrade, setBusyTrade] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillAttribute, setNewSkillAttribute] = useState<Attribute>("INT");
  const { user } = useSession();
  const editable = example || user?.id === ch.owner_id;
  const master =
    !example &&
    !!user &&
    campaigns.some((campaign) => campaign.id === ch.campaign_id && campaign.owner_id === user.id);
  const resourceEditable = editable || master;
  /** Colega de campanha: vê a ficha, não altera nada e rola só testes não registrados. */
  const viewer = !example && !editable && !master;
  const masterRoll = useServerFn(createMasterRoll);
  const offer = useServerFn(offerItem);
  const fetchOffers = useServerFn(incomingOffers);
  const answerOffer = useServerFn(respondOffer);
  const removeItem = useServerFn(removeCharacterItem);
  const save = useServerFn(saveCharacter);
  const saveResources = useServerFn(saveCharacterResources);
  const remove = useServerFn(deleteCharacter);
  const roll = useServerFn(createRoll);
  const useItem = useServerFn(useCharacterItem);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const dice = useDiceRoll();
  const baseline = useRef(JSON.stringify(initial));
  const latest = useRef(ch);
  latest.current = ch;
  const queue = useRef(Promise.resolve());
  const portraitInput = useRef<HTMLInputElement>(null);
  const itemImageInput = useRef<HTMLInputElement>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [cropTarget, setCropTarget] = useState<"portrait" | "item">("portrait");
  useGameRealtime(ch.campaign_id, user?.id ?? null);
  async function persist(value: Character) {
    if (example) return;
    setStatus("Salvando...");
    let failure: unknown = null;
    queue.current = queue.current.then(async () => {
      try {
        if (editable) {
          const known = JSON.parse(baseline.current) as Character;
          const saved = await save({
            data: {
              id: value.id,
              name: value.name,
              sheet: value.sheet,
              campaign_id: value.campaign_id,
              base: {
                updated_at: known.updated_at,
                resources: known.sheet.resources,
                items: known.sheet.items,
                offers: known.sheet.offers,
                notices: known.sheet.notices,
                campaign_id: known.campaign_id,
              },
            },
          });
          baseline.current = JSON.stringify(saved);
          if (JSON.stringify(latest.current) === JSON.stringify(value)) {
            latest.current = saved;
            setCh(saved);
          } else {
            // Houve edição durante o salvamento: mantém as edições locais e adota o que mudou
            // no servidor (ex.: ajuste do mestre) nos campos que o dono não tocou.
            const merged: Character = {
              ...latest.current,
              updated_at: saved.updated_at,
              campaign_id:
                latest.current.campaign_id === value.campaign_id
                  ? saved.campaign_id
                  : latest.current.campaign_id,
              sheet: mergeOwnerSheet(latest.current.sheet, value.sheet, saved.sheet),
            };
            latest.current = merged;
            setCh(merged);
          }
        } else if (master) {
          const saved = await saveResources({
            data: { id: value.id, resources: value.sheet.resources },
          });
          baseline.current = JSON.stringify(saved);
          if (JSON.stringify(latest.current) === JSON.stringify(value)) {
            latest.current = saved;
            setCh(saved);
          }
        } else {
          throw new Error("Você não pode alterar esta ficha.");
        }
        if (JSON.stringify(latest.current) === baseline.current) setStatus("Salvo");
        void qc.invalidateQueries({ queryKey: ["characters"] });
        void qc.invalidateQueries({ queryKey: ["character", value.id] });
        if (value.campaign_id)
          void qc.invalidateQueries({ queryKey: ["campaign", value.campaign_id] });
      } catch (e) {
        failure = e;
        setStatus("Falha ao salvar");
      }
    });
    await queue.current;
    if (failure) throw failure;
  }
  useEffect(() => {
    if (example || !resourceEditable || JSON.stringify(ch) === baseline.current) return;
    setStatus("Alterações pendentes");
    const timer = setTimeout(() => {
      void persist(ch).catch(() => {});
    }, 650);
    return () => clearTimeout(timer);
  }, [ch]);
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (!example && JSON.stringify(latest.current) !== baseline.current) {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => {
      window.removeEventListener("beforeunload", guard);
      if (!example && resourceEditable && JSON.stringify(latest.current) !== baseline.current)
        void persist(latest.current).catch(() => {});
    };
  }, [example, resourceEditable]);
  useEffect(() => {
    const serialized = JSON.stringify(initial);
    if (JSON.stringify(latest.current) === baseline.current && serialized !== baseline.current) {
      baseline.current = serialized;
      latest.current = initial;
      setCh(initial);
    }
  }, [initial]);
  useEffect(() => {
    let active = true;
    if (ch.shared) {
      setPortrait(ch.shared.portrait);
      return;
    }
    if (!ch.sheet.portrait) {
      setPortrait("");
      return;
    }
    void supabase.storage
      .from("portraits")
      .createSignedUrl(ch.sheet.portrait, 3600)
      .then(({ data }) => {
        if (active) setPortrait(data?.signedUrl ?? "");
      });
    return () => {
      active = false;
    };
  }, [ch.sheet.portrait, ch.shared]);
  function patchSheet(patch: Partial<Sheet>) {
    setCh((prev) => ({
      ...prev,
      sheet: applyAutomaticRules({ ...prev.sheet, ...patch }),
    }));
  }
  function resource(key: "life" | "sanity" | "effort", current: number) {
    patchSheet({
      resources: {
        ...ch.sheet.resources,
        [key]: {
          ...ch.sheet.resources[key],
          current: clampResource(current, ch.sheet.resources[key].max),
        },
      },
    });
  }
  async function goBack() {
    try {
      if (!example && JSON.stringify(ch) !== baseline.current) await persist(ch);
      await navigate({ to: example ? "/" : "/personagens" });
    } catch {
      toast.error("Salve suas alterações antes de sair.");
    }
  }
  async function doRoll(label: string, exp: string, bonuses: RollBonus[] = []) {
    let handle: ReturnType<typeof dice.begin> | null = null;
    try {
      validateExpression(exp);
      setRolling(true);
      handle = dice.begin(viewer ? `${label} · teste, não registrado` : label, exp, bonuses);
      if (viewer) {
        void handle.finish(rollDice(exp));
      } else if (master && !editable) {
        const result = await masterRoll({ data: { character_id: ch.id, label, expression: exp } });
        void handle.finish(result.result);
        await qc.invalidateQueries({ queryKey: ["rolls"] });
      } else if (example) {
        const result = rollDice(exp);
        void handle.finish(result);
        setExampleRolls((prev) =>
          [
            {
              id: crypto.randomUUID(),
              owner_id: "example",
              character_id: null,
              campaign_id: null,
              character_name: ch.name,
              label,
              expression: exp,
              result,
              audience: "private" as const,
              created_at: new Date().toISOString(),
            },
            ...prev,
          ].slice(0, 60),
        );
      } else {
        const result = await roll({
          data: { character_id: ch.id, label, expression: exp, audience },
        });
        void handle.finish(result.result);
        await qc.invalidateQueries({ queryKey: ["rolls"] });
      }
    } catch (e) {
      handle?.cancel();
      toast.error(e instanceof Error ? e.message : "Não foi possível rolar.");
    } finally {
      setRolling(false);
    }
  }
  function toggleEquipment(itemId: string) {
    if (!editable) return;
    patchSheet({
      items: s.items.map((candidate) =>
        candidate.id === itemId && isEquipment(candidate)
          ? { ...candidate, equipped: !candidate.equipped }
          : candidate,
      ),
    });
  }
  async function doUseItem(target: Item) {
    if (!editable || usingItem || !canUseItem(s, target)) {
      if (!canUseItem(s, target)) toast.error("Recursos insuficientes ou consumível esgotado.");
      return;
    }
    if (example) {
      const costs = itemCosts(target);
      setCh((prev) => ({ ...prev, sheet: consumeItem(prev.sheet, target.id) }));
      setExampleUses((prev) => [
        {
          id: crypto.randomUUID(),
          owner_id: "example",
          character_id: "example",
          campaign_id: null,
          character_name: ch.name,
          item_id: target.id,
          item_name: target.name,
          item_kind: target.kind,
          costs,
          quantity_used: target.itemType === "consumable" ? 1 : 0,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast.success(`${target.name} usado.`);
      return;
    }
    setUsingItem(target.id);
    try {
      if (JSON.stringify(latest.current) !== baseline.current) await persist(latest.current);
      const before = latest.current;
      const saved = await useItem({ data: { character_id: ch.id, item_id: target.id } });
      baseline.current = JSON.stringify(saved);
      setCh((prev) => {
        const merged =
          JSON.stringify(prev) === JSON.stringify(before)
            ? saved
            : {
                ...prev,
                updated_at: saved.updated_at,
                sheet: {
                  ...prev.sheet,
                  resources: saved.sheet.resources,
                  items: prev.sheet.items.map((candidate) =>
                    candidate.id === target.id
                      ? (saved.sheet.items.find((entry) => entry.id === target.id) ?? candidate)
                      : candidate,
                  ),
                },
              };
        latest.current = merged;
        return merged;
      });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["characters"] }),
        qc.invalidateQueries({ queryKey: ["character", ch.id] }),
        qc.invalidateQueries({ queryKey: ["itemUses"] }),
        ...(ch.campaign_id
          ? [qc.invalidateQueries({ queryKey: ["campaign", ch.campaign_id] })]
          : []),
      ]);
      setStatus("Salvo");
      toast.success(`${target.name} usado. Os custos foram descontados.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível usar este registro.");
    } finally {
      setUsingItem(null);
    }
  }
  function download() {
    const blob = new Blob([JSON.stringify(exportCharacter(ch), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ch.name.replace(/[^\p{L}\p{N}-]/gu, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Ficha exportada. O retrato não está incluído no arquivo.");
  }
  function pickImage(event: React.ChangeEvent<HTMLInputElement>, target: "portrait" | "item") {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !user) return;
    if (!acceptedImageTypes.includes(file.type) || file.size > maxSourceImageBytes) {
      toast.error("Use JPG, PNG ou WebP de até 15 MB.");
      return;
    }
    setCropTarget(target);
    setCropFile(file);
  }
  async function uploadCropped({ blob, transparent }: { blob: Blob; transparent: boolean }) {
    if (!user) return;
    try {
      const folder = cropTarget === "item" ? `${user.id}/items` : user.id;
      const path = `${folder}/${crypto.randomUUID()}${transparent ? "-alpha" : ""}`;
      const { error } = await supabase.storage
        .from("portraits")
        .upload(path, blob, { contentType: blob.type });
      if (error) throw new Error("Não foi possível enviar a imagem.");
      if (cropTarget === "item")
        setItem((current) => (current ? { ...current, image: path } : current));
      else patchSheet({ portrait: path });
      setCropFile(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no envio.");
    }
  }
  function newItem() {
    setItem({
      id: crypto.randomUUID(),
      name: "",
      kind: tab === "descricao" ? "combate" : tab,
      itemType: tab === "combate" || tab === "descricao" ? "equipment" : "common",
      equipped: false,
      expression: "",
      description: "",
      critical: "",
      testAttribute: "AGI",
      testBonus: 0,
      defenseBonus: 0,
      cost: 0,
      sanityCost: 0,
      lifeCost: 0,
      quantity: 1,
      weight: 1,
      image: "",
      attachments: [],
      secret: false,
      newFrom: "",
    });
  }
  function saveItem() {
    if (!item || !item.name.trim()) return;
    try {
      if (item.expression) validateExpression(item.expression);
      patchSheet({ items: [...ch.sheet.items.filter((x) => x.id !== item.id), item] });
      setItem(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Expressão inválida.");
    }
  }
  const s = ch.sheet;
  // Fotos e anexos salvos vêm assinados pelo servidor (dono, mestre ou colega, conforme o acesso);
  // os recém-enviados no editor ainda estão só na pasta do dono e são assinados por ele.
  const savedFiles = useItemFiles(ch.id, s.items, !example);
  const editorFiles = useSignedUrls(
    editable && item ? [item.image, ...item.attachments.map((file) => file.path)] : [],
  );
  const itemImages = { ...(ch.shared?.images ?? {}), ...savedFiles, ...editorFiles };
  const { data: offersIn = [] } = useQuery({
    queryKey: ["offers", ch.id],
    queryFn: () => fetchOffers({ data: { id: ch.id } }),
    enabled: editable && !example && !!ch.campaign_id,
  });
  const { data: tradeCampaign } = useQuery({
    ...campaignQuery(ch.campaign_id ?? "none"),
    enabled: giveItem !== null && !!ch.campaign_id,
  });
  const tradePartners = tradeCampaign?.teammates ?? [];
  function openGive(entry: Item) {
    setGiveItem(entry);
    setGiveTo("");
    setGiveQuantity(1);
    setGiveSecret(entry.secret);
  }
  async function sendOffer() {
    if (!giveItem || !giveTo) return;
    setBusyTrade(true);
    try {
      if (JSON.stringify(latest.current) !== baseline.current) await persist(latest.current);
      await offer({
        data: {
          character_id: ch.id,
          item_id: giveItem.id,
          quantity: giveQuantity,
          to: giveTo,
          secret: giveSecret,
        },
      });
      await qc.invalidateQueries({ queryKey: ["character", ch.id] });
      toast.success("Oferta enviada. O item continua com você até a resposta.");
      setGiveItem(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível oferecer o item.");
    } finally {
      setBusyTrade(false);
    }
  }
  async function answer(from: string, offerId: string, accept: boolean) {
    setBusyTrade(true);
    try {
      if (JSON.stringify(latest.current) !== baseline.current) await persist(latest.current);
      const result = await answerOffer({
        data: { character_id: ch.id, from, offer_id: offerId, accept },
      });
      toast.success(
        !accept
          ? "Oferta recusada."
          : result.accepted
            ? "Item recebido."
            : "A oferta não estava mais disponível.",
      );
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["offers", ch.id] }),
        qc.invalidateQueries({ queryKey: ["character", ch.id] }),
      ]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível responder.");
    } finally {
      setBusyTrade(false);
    }
  }
  async function masterRemove(entry: Item) {
    if (!window.confirm(`Remover "${entry.name}" de ${ch.name}? O jogador será avisado.`)) return;
    try {
      await removeItem({ data: { character_id: ch.id, item_id: entry.id } });
      await qc.invalidateQueries({ queryKey: ["character", ch.id] });
      toast.success("Item removido. O jogador foi avisado.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível remover.");
    }
  }
  function expandItem(entry: Item) {
    setExpanded(expanded === entry.id ? null : entry.id);
    if (editable && entry.newFrom)
      patchSheet({
        items: s.items.map((x) => (x.id === entry.id ? { ...x, newFrom: "" } : x)),
      });
  }
  const equippedItems = s.items.filter((entry) => isEquipment(entry) && entry.equipped);
  const equipmentDefense = equippedItems.reduce((total, entry) => total + entry.defenseBonus, 0);
  const effortLimit = effortLimitPerTurn(s);
  const load = carriedLoad(s);
  const capacity = carryCapacity(s);
  const overloaded = load > capacity;
  const customSkills = s.skills.filter((skill) => !isDefaultSkill(skill.name));
  const trimmedSkillName = newSkillName.trim();
  const skillNameTaken = s.skills.some(
    (skill) => skill.name.toLowerCase() === trimmedSkillName.toLowerCase(),
  );
  function addSkill() {
    if (!trimmedSkillName || skillNameTaken || s.skills.length >= 100) return;
    patchSheet({
      skills: [
        ...s.skills,
        {
          name: trimmedSkillName.slice(0, 60),
          attribute: newSkillAttribute,
          training: 0,
          bonus: 0,
        },
      ],
    });
    setNewSkillName("");
  }
  const temporaryCount = attributes.filter((key) => s.temporaryAttributes[key] !== 0).length;
  const nexOptions = [...Array.from({ length: 19 }, (_, index) => (index + 1) * 5), 99];
  if (!nexOptions.includes(s.nex)) nexOptions.push(s.nex);
  nexOptions.sort((a, b) => a - b);
  const standardClass = classOptions.includes(s.className as (typeof classOptions)[number]);
  const tabs = [
    { id: "combate", label: "Combate", icon: Swords },
    { id: "habilidades", label: "Poderes", icon: Sparkles },
    { id: "rituais", label: "Rituais", icon: ScrollText },
    { id: "inventario", label: "Inventário", icon: Package },
    ...(editable ? [{ id: "descricao" as const, label: "Descrição", icon: BookOpen }] : []),
  ] as const;
  return (
    <main className="sheet-page">
      <div className="sheet-breadcrumb">
        <Button variant="ghost" size="sm" onClick={goBack}>
          <ArrowLeft />
          Agentes
        </Button>
        <span>/</span>
        <span>{ch.name}</span>
        <div className="ml-auto flex items-center gap-2">
          {example ? (
            <span className="preview-label">FICHA DE EXEMPLO · NÃO SALVA</span>
          ) : (
            <span className="save-status">
              {status === "Salvo" ? (
                <Check size={13} />
              ) : status === "Salvando..." ? (
                <LoaderCircle size={13} className="animate-spin" />
              ) : null}
              {status || "Ficha salva"}
            </span>
          )}
          {status === "Falha ao salvar" && (
            <Button
              variant="outline"
              size="icon"
              title="Tentar salvar novamente"
              onClick={() => void persist(ch).catch(() => {})}
            >
              <RotateCcw />
            </Button>
          )}
          {editable && (
            <Button
              variant="ghost"
              size="icon"
              title="Exportar ficha"
              aria-label="Exportar ficha"
              onClick={download}
            >
              <Download />
            </Button>
          )}
        </div>
      </div>
      {viewer && (
        <p className="viewer-note">
          <Eye size={14} />
          Ficha de um colega: só leitura. Testes que você rolar aqui não são registrados.
        </p>
      )}
      {editable && !example && (s.notices.length > 0 || offersIn.length > 0) && (
        <section className="sheet-inbox" aria-label="Avisos e ofertas">
          {offersIn.map(({ from, fromName, offer: incoming }) => (
            <div className="inbox-row offer" key={incoming.id}>
              <Gift size={15} />
              <span>
                <strong>{fromName}</strong> quer te dar: <strong>{incoming.itemName}</strong>
                {incoming.quantity > 1 ? ` (${incoming.quantity})` : ""}
                {incoming.secret ? " · secreto" : ""}
              </span>
              <Button
                size="sm"
                disabled={busyTrade}
                onClick={() => void answer(from, incoming.id, true)}
              >
                <Check /> Aceitar
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={busyTrade}
                onClick={() => void answer(from, incoming.id, false)}
              >
                Recusar
              </Button>
            </div>
          ))}
          {s.notices.map((entry) => (
            <div className="inbox-row" key={entry.id}>
              <Bell size={14} />
              <span>{entry.text}</span>
              <Button
                size="icon"
                variant="ghost"
                aria-label="Dispensar aviso"
                onClick={() => patchSheet({ notices: s.notices.filter((x) => x.id !== entry.id) })}
              >
                <X />
              </Button>
            </div>
          ))}
        </section>
      )}
      {master && !editable && (
        <p className="viewer-note">
          <Eye size={14} />
          Você é o mestre: pode ajustar PV, SAN e PE. Suas rolagens nesta ficha aparecem para todos,
          marcadas como do mestre. As anotações do agente são só do dono.
        </p>
      )}
      <section className="sheet-identity">
        <div
          className={`portrait ${portrait && isCutout(s.portrait) ? "cutout" : ""} ${portrait ? "has-image" : ""}`}
        >
          <EclipseMark size={48} strokeWidth={1} />
          {portrait && <img src={portrait} alt={`Retrato de ${ch.name}`} />}
          <Button
            variant="ghost"
            size="icon"
            title="Enviar retrato"
            aria-label="Enviar retrato"
            disabled={!editable || example}
            onClick={() => portraitInput.current?.click()}
          >
            <Camera size={14} />
          </Button>
          <input
            type="file"
            className="hidden"
            ref={portraitInput}
            onChange={(event) => pickImage(event, "portrait")}
            accept="image/png,image/jpeg,image/webp"
          />
        </div>
        <div className="identity-main">
          <span className="eyebrow">
            DOSSIÊ DE AGENTE / {example ? "PRÉVIA" : ch.id.slice(0, 6).toUpperCase()}
          </span>
          <h1>{ch.name}</h1>
          <div className="identity-details">
            <span>{s.className || "Sem classe"}</span>
            <span>{s.origin || "Sem origem"}</span>
            <span>{s.track || "Sem trilha"}</span>
          </div>
        </div>
        <div className="identity-extra">
          <span className="field-caption">JOGADOR</span>
          <strong>{s.player || "Não informado"}</strong>
          <span className="nex-pill">
            NEX <strong>{s.nex}%</strong>
          </span>
        </div>
        <Button variant="outline" size="sm" disabled={!editable} onClick={() => setEdit(true)}>
          <Pencil />
          Editar ficha
        </Button>
      </section>
      <section className="equipment-hud" aria-labelledby="equipment-title">
        <div className="section-label">
          <h2 id="equipment-title">Equipamentos em uso</h2>
          <span>
            <Backpack size={14} /> {equippedItems.length.toString().padStart(2, "0")}
          </span>
        </div>
        {equippedItems.length === 0 ? (
          <p className="equipment-empty">
            Nenhum equipamento em uso. Equipe armas e proteções pelas abas Combate e Inventário.
          </p>
        ) : (
          <div className="equipment-grid">
            {equippedItems.map((entry) => (
              <article className="equipment-card" key={entry.id}>
                <div className="equipment-card-heading">
                  <span className="equipment-icon">
                    {entry.image && itemImages[entry.image] ? (
                      <img
                        src={itemImages[entry.image]}
                        alt=""
                        className={isCutout(entry.image) ? "cutout" : ""}
                      />
                    ) : entry.kind === "combate" ? (
                      <Swords size={17} />
                    ) : (
                      <ShieldCheck size={17} />
                    )}
                  </span>
                  <div>
                    <h3>{entry.name}</h3>
                    <span>{entry.kind === "combate" ? "ARMA / COMBATE" : "EQUIPAMENTO"}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!editable}
                    onClick={() => toggleEquipment(entry.id)}
                  >
                    Desequipar
                  </Button>
                </div>
                <div className="equipment-stats">
                  {entry.expression && (
                    <span>
                      Dano <strong>{entry.expression}</strong>
                    </span>
                  )}
                  {entry.critical && (
                    <span>
                      Crítico <strong>{entry.critical}</strong>
                    </span>
                  )}
                  {entry.defenseBonus !== 0 && (
                    <span>
                      Defesa{" "}
                      <strong>
                        {entry.defenseBonus > 0 ? "+" : ""}
                        {entry.defenseBonus}
                      </strong>
                    </span>
                  )}
                </div>
                {entry.description && <p>{entry.description}</p>}
              </article>
            ))}
          </div>
        )}
      </section>
      <div className="sheet-layout">
        <aside className="attribute-panel">
          <div className="section-label">
            <h2>Atributos</h2>
            <EclipseMark size={16} />
          </div>
          <div className="attribute-seal">
            <img src={sealArt} alt="" aria-hidden="true" className="attribute-seal-art" />
            <span className="attribute-seal-center">
              <EclipseMark size={44} />
            </span>
            {sealSlots.map(({ key, left, top }) => (
              <button
                type="button"
                key={key}
                className={`attribute-seal-slot attr-${key}`}
                style={{ left: `${left}%`, top: `${top}%` }}
                title={`Rolar ${attributeNames[key]}`}
                aria-label={`Rolar ${attributeNames[key]}: ${effectiveAttribute(s, key)}`}
                disabled={rolling}
                onClick={() =>
                  void doRoll(attributeNames[key], attributeExpression(effectiveAttribute(s, key)))
                }
              >
                <strong>{effectiveAttribute(s, key)}</strong>
                <span>{key}</span>
                {s.temporaryAttributes[key] !== 0 && (
                  <small className="attribute-temporary">
                    {s.temporaryAttributes[key] > 0 ? "+" : ""}
                    {s.temporaryAttributes[key]}
                  </small>
                )}
              </button>
            ))}
          </div>
          <div className="temporary-bar">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setTemporaryOpen(true)}
              aria-label="Editar bônus temporários"
            >
              <TimerReset />
              Bônus temporários
              {temporaryCount > 0 && <span>{temporaryCount}</span>}
            </Button>
            {temporaryCount > 0 && editable && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  patchSheet({
                    temporaryAttributes: { AGI: 0, FOR: 0, INT: 0, PRE: 0, VIG: 0 },
                  })
                }
              >
                Limpar
              </Button>
            )}
          </div>
          <div className="stat-pair">
            <div title={s.autoDefense ? "10 + Agilidade + equipamentos + bônus" : "Defesa manual"}>
              <Shield size={17} />
              <span>Defesa{s.autoDefense ? " · auto" : ""}</span>
              <strong>{s.defense}</strong>
            </div>
            <div>
              <Footprints size={17} />
              <span>Deslocamento</span>
              <strong>
                {s.movement}
                <small> m</small>
              </strong>
            </div>
          </div>
          {master && !editable && (
            <p className="master-resource-note">
              Como mestre, você pode ajustar os valores atuais de PV, SAN e PE.
            </p>
          )}
          <div className="resource-mode">
            <div>
              <Calculator size={15} />
              <span>
                <strong>Cálculo automático</strong>
                <small>Classe, NEX, VIG e PRE</small>
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              role="switch"
              aria-checked={s.autoResources}
              aria-label="Cálculo automático de recursos"
              disabled={!editable || !standardClass}
              onClick={() => patchSheet({ autoResources: !s.autoResources })}
            >
              {s.autoResources ? "Ativado" : "Manual"}
            </Button>
          </div>
          <div className="resource-list">
            {(
              [
                { key: "life", label: "Pontos de vida", short: "PV", icon: Heart },
                { key: "sanity", label: "Sanidade", short: "SAN", icon: Brain },
                { key: "effort", label: "Pontos de esforço", short: "PE", icon: Zap },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <div className={`resource ${key}`} key={key}>
                <div className="resource-heading">
                  <span>
                    <Icon size={15} />
                    {label}
                  </span>
                  <span>
                    {s.resources[key].current} <small>/ {s.resources[key].max}</small>
                  </span>
                </div>
                <div className="resource-bar">
                  <progress
                    value={s.resources[key].current}
                    max={Math.max(1, s.resources[key].max)}
                  />
                </div>
                <div className="resource-controls">
                  {[-5, -1].map((step) => (
                    <Button
                      key={step}
                      variant="outline"
                      size="sm"
                      title={`${label} ${step}`}
                      aria-label={`${label} ${step}`}
                      disabled={!resourceEditable}
                      onClick={() => resource(key, s.resources[key].current + step)}
                    >
                      {step === -5 ? "−5" : "−1"}
                    </Button>
                  ))}
                  <Input
                    aria-label={label}
                    type="number"
                    min={0}
                    max={s.resources[key].max}
                    value={s.resources[key].current}
                    disabled={!resourceEditable}
                    onChange={(e) => resource(key, Number(e.target.value))}
                  />
                  {[1, 5].map((step) => (
                    <Button
                      key={step}
                      variant="outline"
                      size="sm"
                      title={`${label} +${step}`}
                      aria-label={`${label} +${step}`}
                      disabled={!resourceEditable}
                      onClick={() => resource(key, s.resources[key].current + step)}
                    >
                      +{step}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="effort-limit" title="Limite de PE que pode ser gasto em um único turno">
            <Zap size={13} />
            Limite de PE por turno: <strong>{effortLimit}</strong>
          </p>
          <div className="sheet-campaign">
            <span className="field-caption">CAMPANHA</span>
            <Choice
              label="Vínculo"
              value={ch.campaign_id ?? "none"}
              disabled={!editable || example}
              onChange={(value) =>
                setCh((prev) => ({ ...prev, campaign_id: value === "none" ? null : value }))
              }
              options={[
                { value: "none", label: "Agente independente" },
                ...campaigns.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
            {ch.campaign_id && (
              <Link
                to="/campanhas/$id"
                params={{ id: ch.campaign_id }}
                className="text-primary text-xs mt-3 block"
              >
                Abrir campanha →
              </Link>
            )}
          </div>
        </aside>
        <section className="skills-panel">
          <div className="section-label">
            <h2>Perícias</h2>
            <span>{s.skills.length.toString().padStart(2, "0")}</span>
          </div>
          <div className="skill-search">
            <Input
              aria-label="Filtrar perícias"
              placeholder="Filtrar perícias..."
              value={skillSearch}
              onChange={(e) => setSkillSearch(e.target.value)}
            />
          </div>
          <div className="skill-table-header">
            <span>PERÍCIA</span>
            <span>ATR.</span>
            <span>TREINO</span>
            <span>BÔNUS</span>
          </div>
          <div className="skill-table">
            {s.skills
              .filter((skill) => skill.name.toLowerCase().includes(skillSearch.toLowerCase()))
              .map((skill) => (
                <div
                  key={skill.name}
                  className={`skill-row ${skill.training > 0 ? "trained" : ""}`}
                >
                  <Button
                    variant="ghost"
                    className="skill-roll"
                    title={`Rolar ${skill.name}`}
                    disabled={rolling}
                    onClick={() =>
                      void doRoll(
                        `${skill.name} (${skill.attribute})`,
                        attributeExpression(
                          effectiveAttribute(s, skill.attribute),
                          skill.training + skill.bonus,
                        ),
                        skillRollBonuses(skill),
                      )
                    }
                  >
                    <SkillBadge name={skill.name} attribute={skill.attribute} />
                    <span>{skill.name}</span>
                  </Button>
                  <select
                    className={`skill-attribute-select attr-${skill.attribute} ${
                      defaultSkillAttribute(skill.name) &&
                      defaultSkillAttribute(skill.name) !== skill.attribute
                        ? "changed"
                        : ""
                    }`}
                    aria-label={`Atributo usado em ${skill.name}`}
                    title={
                      defaultSkillAttribute(skill.name) &&
                      defaultSkillAttribute(skill.name) !== skill.attribute
                        ? `Alterado. No livro: ${defaultSkillAttribute(skill.name)}`
                        : `Atributo de ${skill.name}`
                    }
                    value={skill.attribute}
                    disabled={!editable}
                    onChange={(e) => {
                      const attribute = attributes.find((key) => key === e.target.value);
                      if (!attribute) return;
                      patchSheet({
                        skills: s.skills.map((x) =>
                          x.name === skill.name ? { ...x, attribute } : x,
                        ),
                      });
                    }}
                  >
                    {attributes.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                  <select
                    className="skill-training"
                    aria-label={`Treinamento ${skill.name}`}
                    title={trainingLabel(skill.training)}
                    value={skill.training}
                    disabled={!editable}
                    onChange={(e) =>
                      patchSheet({
                        skills: s.skills.map((x) =>
                          x.name === skill.name ? { ...x, training: Number(e.target.value) } : x,
                        ),
                      })
                    }
                  >
                    {trainingDegrees.map((degree) => (
                      <option key={degree.value} value={degree.value}>
                        {degree.value === 0 ? "—" : `+${degree.value}`}
                      </option>
                    ))}
                    {!trainingDegrees.some((degree) => degree.value === skill.training) && (
                      <option value={skill.training}>+{skill.training}</option>
                    )}
                  </select>
                  <Input
                    aria-label={`Bônus ${skill.name}`}
                    type="number"
                    min={-99}
                    max={99}
                    value={skill.bonus}
                    disabled={!editable}
                    onChange={(e) =>
                      patchSheet({
                        skills: s.skills.map((x) =>
                          x.name === skill.name
                            ? { ...x, bonus: Math.max(-99, Math.min(99, Number(e.target.value))) }
                            : x,
                        ),
                      })
                    }
                  />
                </div>
              ))}
          </div>
          <p className="skill-legend">
            Treino: — destreinado · +5 treinado · +10 veterano · +15 expert. Clique no atributo para
            usar outro no teste.
          </p>
          {editable && (
            <Button
              variant="outline"
              size="sm"
              className="skill-manage"
              onClick={() => setSkillsOpen(true)}
            >
              <Plus />
              Perícias personalizadas
            </Button>
          )}
        </section>
        <section className="content-panel">
          <div className="sheet-tabs">
            {tabs.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant="ghost"
                className={tab === id ? "active" : ""}
                onClick={() => setTab(id)}
              >
                <Icon size={14} />
                {label}
              </Button>
            ))}
          </div>
          <div className="content-heading">
            <h2>{tabs.find((t) => t.id === tab)?.label}</h2>
            {tab !== "descricao" && (
              <Button variant="outline" size="sm" disabled={!editable} onClick={newItem}>
                <Plus />
                Adicionar
              </Button>
            )}
          </div>
          {(tab === "combate" || tab === "inventario") && (
            <p
              className={`load-meter ${overloaded ? "overloaded" : ""}`}
              title={`Capacidade de carga: 5 espaços por ponto de Força (2 com Força 0)${s.carryBonus ? `, ${s.carryBonus > 0 ? "+" : ""}${s.carryBonus} de bônus` : ""}`}
            >
              <Backpack size={13} />
              Carga: <strong>{load}</strong> / {capacity} espaços
              {overloaded && <span>Sobrecarregado</span>}
            </p>
          )}
          {tab === "descricao" ? (
            <Textarea
              aria-label="História e anotações"
              placeholder="História, aparência, objetivos e anotações do agente..."
              className="min-h-72"
              value={s.notes}
              disabled={!editable}
              onChange={(e) => patchSheet({ notes: e.target.value })}
            />
          ) : (
            <div className="sheet-items">
              {s.items
                .filter((i) => i.kind === tab)
                .map((i) => (
                  <article className="sheet-item" key={i.id}>
                    <div className="item-header">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Expandir informações"
                        aria-label={`Expandir ${i.name}`}
                        onClick={() => expandItem(i)}
                      >
                        <ChevronDown className={expanded === i.id ? "rotate-180" : ""} />
                      </Button>
                      {i.image && itemImages[i.image] && (
                        <img
                          src={itemImages[i.image]}
                          alt=""
                          className={`item-thumb ${isCutout(i.image) ? "cutout" : ""}`}
                        />
                      )}
                      <div className="item-summary">
                        <h3>
                          {i.name}
                          {i.newFrom && editable && (
                            <span className="item-badge new">Novo · de {i.newFrom}</span>
                          )}
                          {i.secret && <span className="item-badge">Secreto</span>}
                        </h3>
                        <p>
                          {(tab === "combate" || tab === "inventario") && (
                            <span className="item-kind">
                              {i.itemType === "equipment"
                                ? "EQUIPAMENTO"
                                : i.itemType === "consumable"
                                  ? "CONSUMÍVEL"
                                  : i.itemType === "document"
                                    ? "DOCUMENTO"
                                    : "ITEM COMUM"}
                            </span>
                          )}
                          {i.expression && (
                            <span>
                              Dano: <strong>{i.expression}</strong>
                            </span>
                          )}
                          {i.critical && <span>Crítico: {i.critical}</span>}
                          {isUsableItem(i) && <span>Custo: {formatCosts(itemCosts(i))}</span>}
                          {isUsableItem(i) && i.cost > effortLimit && (
                            <span className="text-destructive">
                              Acima do limite de PE por turno
                            </span>
                          )}
                          {isEquipment(i) && i.defenseBonus !== 0 && (
                            <span>
                              Defesa: {i.defenseBonus > 0 ? "+" : ""}
                              {i.defenseBonus}
                            </span>
                          )}
                          {(tab === "inventario" || i.itemType === "consumable") && (
                            <span>
                              {i.quantity} un. · {i.weight} espaço{i.weight === 1 ? "" : "s"}/un.
                            </span>
                          )}
                          {tab === "combate" && i.itemType !== "consumable" && (
                            <span>
                              {i.weight} espaço{i.weight === 1 ? "" : "s"}
                            </span>
                          )}
                        </p>
                      </div>
                      <div className="item-actions">
                        {i.attachments.length > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            title={`Abrir anexos de ${i.name}`}
                            onClick={() => setDocumentItem(i)}
                          >
                            <FileText />
                            {i.attachments.length > 1 ? `${i.attachments.length} anexos` : "Abrir"}
                          </Button>
                        )}
                        {isUsableItem(i) && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="item-use-button"
                            disabled={!editable || usingItem !== null || !canUseItem(s, i)}
                            onClick={() => void doUseItem(i)}
                          >
                            {usingItem === i.id ? (
                              <LoaderCircle className="animate-spin" />
                            ) : (
                              <Play />
                            )}
                            Usar
                          </Button>
                        )}
                        {isEquipment(i) && (
                          <Button
                            variant={i.equipped ? "secondary" : "outline"}
                            size="sm"
                            className="item-equip-button"
                            disabled={!editable}
                            onClick={() => toggleEquipment(i.id)}
                          >
                            <ShieldCheck />
                            {i.equipped ? "Desequipar" : "Equipar"}
                          </Button>
                        )}
                        {tab === "combate" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title={`Teste de ataque ${i.name}`}
                            aria-label={`Teste de ataque ${i.name}`}
                            disabled={rolling}
                            onClick={() =>
                              void doRoll(
                                `Ataque: ${i.name} (${i.testAttribute})`,
                                attributeExpression(
                                  effectiveAttribute(s, i.testAttribute),
                                  i.testBonus,
                                ),
                                i.testBonus
                                  ? [{ label: "Bônus do ataque", value: i.testBonus }]
                                  : [],
                              )
                            }
                          >
                            <Swords />
                          </Button>
                        )}
                        {i.expression && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title={`Rolar ${i.name}`}
                            aria-label={`Rolar ${i.name}`}
                            disabled={rolling}
                            onClick={() => void doRoll(i.name, i.expression)}
                          >
                            <Dices />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          title={`Editar ${i.name}`}
                          aria-label={`Editar ${i.name}`}
                          disabled={!editable}
                          onClick={() => setItem({ ...i })}
                        >
                          <Pencil size={13} />
                        </Button>
                        {editable &&
                          !example &&
                          ch.campaign_id &&
                          (i.kind === "combate" || i.kind === "inventario") && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title={`Dar ${i.name} para um colega`}
                              aria-label={`Dar ${i.name} para um colega`}
                              onClick={() => openGive(i)}
                            >
                              <Send size={13} />
                            </Button>
                          )}
                        {master && !editable && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            title={`Remover ${i.name} (o jogador é avisado)`}
                            aria-label={`Remover ${i.name}`}
                            onClick={() => void masterRemove(i)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        )}
                      </div>
                    </div>
                    {editable &&
                      s.offers
                        .filter((pending) => pending.itemId === i.id)
                        .map((pending) => (
                          <p className="item-offer" key={pending.id}>
                            <Send size={12} /> Oferecido a {pending.toName}
                            {pending.quantity > 1 ? ` (${pending.quantity})` : ""}, aguardando
                            resposta.
                            <button
                              type="button"
                              onClick={() =>
                                patchSheet({
                                  offers: s.offers.filter((x) => x.id !== pending.id),
                                })
                              }
                            >
                              Cancelar
                            </button>
                          </p>
                        ))}
                    {expanded === i.id && (
                      <p className="item-description">
                        {i.description || "Sem informações adicionais."}
                      </p>
                    )}
                  </article>
                ))}
              {s.items.filter((i) => i.kind === tab).length === 0 && (
                <div className="empty-items">
                  <EclipseMark size={35} strokeWidth={0.7} />
                  <p>Nenhum registro neste dossiê.</p>
                </div>
              )}
            </div>
          )}
          <section className="roll-section">
            <div className="section-label">
              <h2>Rolagem de dados</h2>
              <Dices size={17} />
            </div>
            <div className="roll-command">
              <Input
                aria-label="Expressão de dados"
                value={expression}
                onChange={(e) => setExpression(e.target.value)}
                placeholder="2d6+3"
              />
              <Button disabled={rolling} onClick={() => void doRoll("Rolagem livre", expression)}>
                {rolling ? <LoaderCircle className="animate-spin" /> : <Dices />}Rolar
              </Button>
            </div>
            <DiceToggle />
            {editable && (
              <Choice
                label="Visibilidade da próxima rolagem"
                value={audience}
                disabled={!ch.campaign_id}
                onChange={(v) => setAudience(v === "all" ? "all" : "private")}
                options={
                  ch.campaign_id
                    ? [
                        { value: "private", label: "Só eu e o mestre" },
                        { value: "all", label: "Todos da campanha" },
                      ]
                    : [{ value: "private", label: "Somente eu" }]
                }
              />
            )}
            <div className="roll-history-title">
              <span>HISTÓRICO DE ROLAGENS E USOS</span>
              <span>{example ? "PRÉVIA" : "REGISTRO SEGURO"}</span>
            </div>
            {example ? (
              <RollHistory rolls={exampleRolls} uses={exampleUses} />
            ) : (
              <Suspense
                fallback={<p className="text-muted-foreground text-sm">Carregando histórico...</p>}
              >
                <CharacterRolls id={ch.id} />
              </Suspense>
            )}
          </section>
        </section>
      </div>
      <Dialog open={edit} onOpenChange={setEdit}>
        <DialogContent className="editor-modal">
          <DialogTitle>Editar ficha</DialogTitle>
          <DialogDescription>Identificação, atributos e valores máximos.</DialogDescription>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Nome do agente"
              value={ch.name}
              onChange={(name) => setCh((prev) => ({ ...prev, name }))}
            />
            <Field label="Jogador" value={s.player} onChange={(player) => patchSheet({ player })} />
            <Field label="Origem" value={s.origin} onChange={(origin) => patchSheet({ origin })} />
            <Choice
              label="Classe"
              value={standardClass ? s.className : "Personalizada"}
              onChange={(className) =>
                patchSheet(
                  className === "Personalizada"
                    ? { className: "", autoResources: false }
                    : { className },
                )
              }
              options={[
                ...classOptions.map((option) => ({ value: option, label: option })),
                { value: "Personalizada", label: "Classe personalizada" },
              ]}
            />
            <Field label="Trilha" value={s.track} onChange={(track) => patchSheet({ track })} />
            <Choice
              label="NEX"
              value={String(s.nex)}
              onChange={(nex) => patchSheet({ nex: Number(nex) })}
              options={nexOptions.map((nex) => ({ value: String(nex), label: `${nex}%` }))}
            />
          </div>
          {!standardClass && (
            <Field
              label="Nome da classe personalizada"
              value={s.className}
              onChange={(className) => patchSheet({ className, autoResources: false })}
            />
          )}
          <div className="editor-help">
            <strong>Atributos base</strong>
            <span>Eles definem os recursos automáticos. Bônus temporários ficam separados.</span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {attributes.map((a) => (
              <Field
                key={a}
                label={a}
                type="number"
                value={s.attributes[a]}
                onChange={(v) =>
                  patchSheet({
                    attributes: { ...s.attributes, [a]: Math.max(0, Math.min(10, Number(v))) },
                  })
                }
              />
            ))}
          </div>
          <div className="editor-help">
            <strong>PV, SAN e PE máximos</strong>
            <span>
              {s.autoResources
                ? "Calculados pela classe, NEX e atributos base. Dano e gasto atual são preservados."
                : "Modo manual: edite os máximos para aplicar regras próprias."}
            </span>
          </div>
          <Choice
            label="Modo de cálculo"
            value={s.autoResources ? "auto" : "manual"}
            disabled={!standardClass}
            onChange={(mode) => patchSheet({ autoResources: mode === "auto" })}
            options={[
              { value: "auto", label: "Automático pelo livro básico" },
              { value: "manual", label: "Manual para regras personalizadas" },
            ]}
          />
          <div className="grid grid-cols-3 gap-2">
            {(["life", "sanity", "effort"] as const).map((key, i) => (
              <Field
                key={key}
                label={["PV máximo", "SAN máximo", "PE máximo"][i] ?? key}
                type="number"
                value={s.resources[key].max}
                disabled={s.autoResources}
                onChange={(v) => {
                  const max = Math.max(0, Math.min(9999, Number(v)));
                  patchSheet({
                    resources: {
                      ...s.resources,
                      [key]: { max, current: clampResource(s.resources[key].current, max) },
                    },
                  });
                }}
              />
            ))}
          </div>
          <div className="editor-help">
            <strong>Defesa</strong>
            <span>
              {s.autoDefense
                ? `10 + Agilidade ${effectiveAttribute(s, "AGI")} + equipamentos ${equipmentDefense} + bônus ${s.defenseBonus} = ${automaticDefense(s)}. A Agilidade temporária também conta.`
                : "Modo manual: informe o valor total para aplicar regras próprias."}
            </span>
          </div>
          <Choice
            label="Cálculo da defesa"
            value={s.autoDefense ? "auto" : "manual"}
            onChange={(mode) => patchSheet({ autoDefense: mode === "auto" })}
            options={[
              { value: "auto", label: "Automática: 10 + AGI + equipamento + bônus" },
              { value: "manual", label: "Manual para regras personalizadas" },
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            {s.autoDefense ? (
              <Field
                label="Bônus adicional de defesa"
                type="number"
                value={s.defenseBonus}
                onChange={(v) =>
                  patchSheet({ defenseBonus: Math.max(-99, Math.min(999, Number(v))) })
                }
              />
            ) : (
              <Field
                label="Defesa manual"
                type="number"
                value={s.defense}
                onChange={(v) => patchSheet({ defense: Math.max(0, Math.min(999, Number(v))) })}
              />
            )}
            <Field
              label="Deslocamento (m)"
              type="number"
              value={s.movement}
              onChange={(v) => patchSheet({ movement: Math.max(0, Math.min(999, Number(v))) })}
            />
            <Field
              label="Bônus de carga (espaços)"
              type="number"
              value={s.carryBonus}
              onChange={(v) => patchSheet({ carryBonus: Math.max(-99, Math.min(999, Number(v))) })}
            />
            <Field
              label="Bônus no limite de PE por turno"
              type="number"
              value={s.effortLimitBonus}
              onChange={(v) =>
                patchSheet({ effortLimitBonus: Math.max(-99, Math.min(99, Number(v))) })
              }
            />
          </div>
          <Button onClick={() => setEdit(false)}>
            <Check />
            Concluir
          </Button>
          {!example && (
            <Button
              variant="ghost"
              className="text-destructive"
              onClick={() => setDeleteOpen(true)}
            >
              <Trash2 />
              Excluir agente
            </Button>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={skillsOpen} onOpenChange={setSkillsOpen}>
        <DialogContent className="editor-modal">
          <DialogTitle>Perícias personalizadas</DialogTitle>
          <DialogDescription>
            Adicione perícias extras (por exemplo, uma Profissão específica) ou remova as que você
            criou. As 28 perícias do livro continuam fixas.
          </DialogDescription>
          <div className="grid grid-cols-[1fr_140px] gap-3">
            <Field label="Nome da perícia" value={newSkillName} onChange={setNewSkillName} />
            <Choice
              label="Atributo"
              value={newSkillAttribute}
              onChange={(value) => {
                const attribute = attributes.find((key) => key === value);
                if (attribute) setNewSkillAttribute(attribute);
              }}
              options={attributes.map((key) => ({ value: key, label: attributeNames[key] }))}
            />
          </div>
          {skillNameTaken && trimmedSkillName && (
            <p className="text-destructive text-xs">Já existe uma perícia com esse nome.</p>
          )}
          <Button
            disabled={!editable || !trimmedSkillName || skillNameTaken || s.skills.length >= 100}
            onClick={addSkill}
          >
            <Plus />
            Adicionar perícia
          </Button>
          <div className="temporary-list">
            {customSkills.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nenhuma perícia personalizada.</p>
            ) : (
              customSkills.map((skill) => (
                <div className="temporary-row" key={skill.name}>
                  <div>
                    <strong>{skill.name}</strong>
                    <span>
                      {attributeNames[skill.attribute]} · {trainingLabel(skill.training)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    aria-label={`Remover ${skill.name}`}
                    disabled={!editable}
                    onClick={() =>
                      patchSheet({ skills: s.skills.filter((x) => x.name !== skill.name) })
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))
            )}
          </div>
          <Button variant="outline" onClick={() => setSkillsOpen(false)}>
            <Check />
            Concluir
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={temporaryOpen} onOpenChange={setTemporaryOpen}>
        <DialogContent className="editor-modal">
          <DialogTitle>Bônus temporários</DialogTitle>
          <DialogDescription>
            Some ou remova modificadores sem apagar os atributos base. O total já entra nos testes
            de atributos, perícias e ataques.
          </DialogDescription>
          <div className="temporary-list">
            {attributes.map((key) => (
              <div className="temporary-row" key={key}>
                <div>
                  <strong>{attributeNames[key]}</strong>
                  <span>
                    Base {s.attributes[key]} · Total {effectiveAttribute(s, key)}
                  </span>
                </div>
                <div className="temporary-controls">
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Diminuir bônus de ${attributeNames[key]}`}
                    disabled={!editable || s.temporaryAttributes[key] <= -10}
                    onClick={() =>
                      patchSheet({
                        temporaryAttributes: {
                          ...s.temporaryAttributes,
                          [key]: s.temporaryAttributes[key] - 1,
                        },
                      })
                    }
                  >
                    <Minus />
                  </Button>
                  <Input
                    aria-label={`Bônus temporário de ${attributeNames[key]}`}
                    type="number"
                    min={-10}
                    max={10}
                    disabled={!editable}
                    value={s.temporaryAttributes[key]}
                    onChange={(event) =>
                      patchSheet({
                        temporaryAttributes: {
                          ...s.temporaryAttributes,
                          [key]: Math.max(-10, Math.min(10, Number(event.target.value))),
                        },
                      })
                    }
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={`Aumentar bônus de ${attributeNames[key]}`}
                    disabled={!editable || s.temporaryAttributes[key] >= 10}
                    onClick={() =>
                      patchSheet({
                        temporaryAttributes: {
                          ...s.temporaryAttributes,
                          [key]: s.temporaryAttributes[key] + 1,
                        },
                      })
                    }
                  >
                    <Plus />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <p className="temporary-note">
            PV e PE automáticos usam Vigor e Presença base, sem o modificador temporário.
          </p>
          <Button
            variant="outline"
            disabled={!editable || temporaryCount === 0}
            onClick={() =>
              patchSheet({
                temporaryAttributes: { AGI: 0, FOR: 0, INT: 0, PRE: 0, VIG: 0 },
              })
            }
          >
            <RotateCcw />
            Limpar todos os bônus
          </Button>
          <Button onClick={() => setTemporaryOpen(false)}>
            <Check />
            Concluir
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog
        open={item !== null}
        onOpenChange={(open) => {
          if (!open) setItem(null);
        }}
      >
        <DialogContent className="editor-modal">
          <DialogTitle>
            {s.items.some((i) => i.id === item?.id) ? "Editar registro" : "Novo registro"}
          </DialogTitle>
          <DialogDescription>
            Personalize dados, custos, classificação e efeitos. Nada é fixo pelo catálogo.
          </DialogDescription>
          {item && (
            <>
              <Field
                label="Nome"
                value={item.name}
                onChange={(name) => setItem({ ...item, name })}
              />
              <div className="item-photo-field">
                <div className={`item-photo ${item.image && isCutout(item.image) ? "cutout" : ""}`}>
                  {item.image && itemImages[item.image] ? (
                    <img src={itemImages[item.image]} alt={`Foto de ${item.name || "item"}`} />
                  ) : (
                    <Camera size={18} aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!editable || example}
                    onClick={() => itemImageInput.current?.click()}
                  >
                    <Camera />
                    {item.image ? "Trocar foto" : "Adicionar foto"}
                  </Button>
                  {item.image && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setItem({ ...item, image: "" })}
                    >
                      Remover foto
                    </Button>
                  )}
                </div>
                <input
                  type="file"
                  className="hidden"
                  ref={itemImageInput}
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => pickImage(event, "item")}
                />
              </div>
              {(item.kind === "combate" || item.kind === "inventario") && (
                <Choice
                  label="Classificação do item"
                  value={item.itemType}
                  onChange={(value) => {
                    const itemType = value as Item["itemType"];
                    setItem({
                      ...item,
                      itemType,
                      equipped: itemType === "equipment" ? item.equipped : false,
                    });
                  }}
                  options={[
                    { value: "equipment", label: "Equipamento — pode ser equipado" },
                    { value: "consumable", label: "Consumível — apenas usar" },
                    { value: "common", label: "Item comum — sem ação" },
                    { value: "document", label: "Documento — pista com anexos" },
                  ]}
                />
              )}
              {(item.kind === "combate" || item.kind === "inventario") && (
                <>
                  <AttachmentPicker
                    value={item.attachments}
                    onChange={(attachments) => setItem({ ...item, attachments })}
                    urls={itemImages}
                    userId={user?.id}
                    folder="items"
                    disabled={!editable || example}
                  />
                  <label className="check-row">
                    <input
                      type="checkbox"
                      checked={item.secret}
                      onChange={(e) => setItem({ ...item, secret: e.target.checked })}
                    />
                    Secreto: os colegas de campanha não veem este item (o mestre vê)
                  </label>
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Expressão de dano/dados"
                  value={item.expression}
                  onChange={(expression) => setItem({ ...item, expression })}
                />
                <Field
                  label="Crítico"
                  value={item.critical}
                  onChange={(critical) => setItem({ ...item, critical })}
                />
              </div>
              {item.kind === "combate" && (
                <div className="grid grid-cols-2 gap-3">
                  <Choice
                    label="Atributo do ataque"
                    value={item.testAttribute}
                    onChange={(v) => {
                      const a = attributes.find((a) => a === v);
                      if (a) setItem({ ...item, testAttribute: a });
                    }}
                    options={attributes.map((a) => ({ value: a, label: attributeNames[a] }))}
                  />
                  <Field
                    label="Bônus do teste"
                    type="number"
                    value={item.testBonus}
                    onChange={(v) =>
                      setItem({ ...item, testBonus: Math.max(-99, Math.min(99, Number(v))) })
                    }
                  />
                </div>
              )}
              {isEquipment(item) && (
                <Field
                  label="Bônus de defesa enquanto equipado"
                  type="number"
                  value={item.defenseBonus}
                  onChange={(v) =>
                    setItem({
                      ...item,
                      defenseBonus: Math.max(-99, Math.min(99, Number(v))),
                    })
                  }
                />
              )}
              {isUsableItem(item) && (
                <div className="item-cost-editor">
                  <div className="editor-help">
                    <strong>Custo por uso</strong>
                    <span>
                      O botão Usar desconta estes valores e grava a ação no histórico. Deixe zero
                      quando não houver custo.
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Field
                      label="PE"
                      type="number"
                      value={item.cost}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          cost: Math.max(0, Math.min(999, Math.round(Number(v)))),
                        })
                      }
                    />
                    <Field
                      label="Sanidade"
                      type="number"
                      value={item.sanityCost}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          sanityCost: Math.max(0, Math.min(999, Math.round(Number(v)))),
                        })
                      }
                    />
                    <Field
                      label="PV"
                      type="number"
                      value={item.lifeCost}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          lifeCost: Math.max(0, Math.min(999, Math.round(Number(v)))),
                        })
                      }
                    />
                  </div>
                </div>
              )}
              {(item.kind === "combate" || item.kind === "inventario") && (
                <div className="grid grid-cols-2 gap-3">
                  {(item.kind === "inventario" || item.itemType === "consumable") && (
                    <Field
                      label="Quantidade"
                      type="number"
                      value={item.quantity}
                      onChange={(v) =>
                        setItem({ ...item, quantity: Math.max(0, Math.min(999, Number(v))) })
                      }
                    />
                  )}
                  <Field
                    label="Espaços por unidade"
                    type="number"
                    value={item.weight}
                    onChange={(v) =>
                      setItem({ ...item, weight: Math.max(0, Math.min(999, Number(v))) })
                    }
                  />
                </div>
              )}
              <label className="field-label">
                Informações
                <Textarea
                  aria-label="Informações"
                  className="min-h-36"
                  value={item.description}
                  onChange={(e) => setItem({ ...item, description: e.target.value })}
                />
              </label>
              <Button disabled={!item.name.trim()} onClick={saveItem}>
                <Check />
                Salvar registro
              </Button>
              {s.items.some((i) => i.id === item.id) && (
                <Button
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    patchSheet({ items: s.items.filter((i) => i.id !== item.id) });
                    setItem(null);
                  }}
                >
                  <Trash2 />
                  Remover registro
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
      <DocumentViewer item={documentItem} urls={itemImages} onClose={() => setDocumentItem(null)} />
      <Dialog
        open={giveItem !== null}
        onOpenChange={(open) => {
          if (!open && !busyTrade) setGiveItem(null);
        }}
      >
        <DialogContent className="editor-modal">
          <DialogTitle>Dar {giveItem?.name}</DialogTitle>
          <DialogDescription>
            O colega precisa aceitar. Até lá, o item continua com você.
          </DialogDescription>
          {!tradeCampaign ? (
            <LoaderCircle className="animate-spin" />
          ) : tradePartners.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nenhum colega da campanha tem agente vinculado ainda.
            </p>
          ) : (
            <Choice
              label="Para quem"
              value={giveTo}
              onChange={setGiveTo}
              options={[
                { value: "", label: "Escolha um agente" },
                ...tradePartners.map((partner) => ({
                  value: partner.id,
                  label: `${partner.name} (${partner.sheet.player || "Jogador"})`,
                })),
              ]}
            />
          )}
          {giveItem && giveItem.quantity > 1 && (
            <Field
              label={`Quantidade (você tem ${giveItem.quantity})`}
              type="number"
              value={giveQuantity}
              onChange={(v) =>
                setGiveQuantity(
                  Math.max(1, Math.min(giveItem.quantity, Math.round(Number(v)) || 1)),
                )
              }
            />
          )}
          <label className="check-row">
            <input
              type="checkbox"
              checked={giveSecret}
              onChange={(e) => setGiveSecret(e.target.checked)}
            />
            Secreto: na ficha de quem receber, os outros colegas não verão este item
          </label>
          <Button disabled={busyTrade || !giveTo} onClick={() => void sendOffer()}>
            {busyTrade ? <LoaderCircle className="animate-spin" /> : <Send />}
            Oferecer item
          </Button>
        </DialogContent>
      </Dialog>
      <ImageCropDialog
        file={cropFile}
        title={cropTarget === "item" ? "Enquadrar foto do item" : "Enquadrar retrato"}
        shapes={cropTarget === "item" ? itemShapes : portraitShapes}
        onCancel={() => setCropFile(null)}
        onConfirm={uploadCropped}
      />
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogTitle>Excluir {ch.name}?</DialogTitle>
          <DialogDescription>
            A ficha será excluída permanentemente. Exporte uma cópia antes de continuar.
          </DialogDescription>
          <Button
            variant="destructive"
            onClick={async () => {
              try {
                await remove({ data: { id: ch.id } });
                await qc.invalidateQueries({ queryKey: ["characters"] });
                await navigate({ to: "/personagens" });
              } catch {
                toast.error("Não foi possível excluir.");
              }
            }}
          >
            <Trash2 />
            Excluir definitivamente
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
function CharacterRolls({ id }: { id: string }) {
  const { data: rolls } = useSuspenseQuery(rollsQuery({ character_id: id }));
  const { data: uses } = useSuspenseQuery(itemUsesQuery({ character_id: id }));
  return <RollHistory rolls={rolls} uses={uses} />;
}
function formatCosts(costs: ResourceCosts) {
  const parts = [
    costs.effort > 0 ? `${costs.effort} PE` : "",
    costs.sanity > 0 ? `${costs.sanity} SAN` : "",
    costs.life > 0 ? `${costs.life} PV` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "sem custo";
}
const historyPage = 8;
function dayLabel(date: Date) {
  const today = new Date();
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((start(today) - start(date)) / 86400000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Ontem";
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    ...(date.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
  });
}
function stamp(date: Date) {
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
/** Histórico compacto: agrupado por dia, poucas linhas por vez e detalhes ao clicar. */
export function RollHistory({ rolls, uses = [] }: { rolls: GameRoll[]; uses?: ItemUse[] }) {
  const [visible, setVisible] = useState(historyPage);
  const activity = [
    ...rolls.map((roll) => ({ type: "roll" as const, value: roll, created_at: roll.created_at })),
    ...uses.map((use) => ({ type: "use" as const, value: use, created_at: use.created_at })),
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const shown = activity.slice(0, visible);
  if (activity.length === 0)
    return (
      <div className="roll-history">
        <div className="no-rolls">
          <Dices size={24} />
          <p>Nenhuma rolagem ou uso registrado.</p>
        </div>
      </div>
    );
  return (
    <div className="roll-history compact">
      <div className="roll-history-scroll">
        {shown.map((entry, index) => {
          const date = new Date(entry.created_at);
          const day = dayLabel(date);
          const previous = shown[index - 1];
          const newDay = !previous || dayLabel(new Date(previous.created_at)) !== day;
          const when = (
            <time
              className="roll-when"
              dateTime={entry.created_at}
              title={date.toLocaleString("pt-BR")}
            >
              {day === "Hoje" ? stamp(date) : `${day} · ${stamp(date)}`}
            </time>
          );
          return (
            <Fragment key={entry.value.id}>
              {newDay && <div className="roll-day">{day}</div>}
              {entry.type === "roll" ? (
                <details className="roll-record">
                  <summary>
                    <span className="roll-total">{entry.value.result.total}</span>
                    <span className="roll-main">
                      <strong>{entry.value.label}</strong>
                      <small>{entry.value.character_name}</small>
                    </span>
                    <span className="roll-meta">
                      {entry.value.audience === "all" ? (
                        <Users size={11} aria-label="Compartilhada" />
                      ) : (
                        <Lock size={11} aria-label="Privada" />
                      )}
                      {when}
                    </span>
                  </summary>
                  <p className="roll-output">
                    {entry.value.expression} → {entry.value.result.output}
                  </p>
                </details>
              ) : (
                <details className="roll-record use-record">
                  <summary>
                    <span className="roll-total use-record-icon">
                      {entry.value.item_kind === "rituais" ? <ScrollText /> : <Play />}
                    </span>
                    <span className="roll-main">
                      <strong>Uso: {entry.value.item_name}</strong>
                      <small>{entry.value.character_name}</small>
                    </span>
                    <span className="roll-meta">
                      <Lock size={11} aria-label="Visível ao jogador e ao mestre" />
                      {when}
                    </span>
                  </summary>
                  <p className="roll-output">
                    {formatCosts(entry.value.costs)}
                    {entry.value.quantity_used > 0 ? " · 1 unidade consumida" : ""} ·{" "}
                    {entry.value.item_kind === "rituais"
                      ? "Ritual utilizado"
                      : entry.value.item_kind === "habilidades"
                        ? "Poder utilizado"
                        : "Consumível utilizado"}
                  </p>
                </details>
              )}
            </Fragment>
          );
        })}
      </div>
      <div className="roll-history-more">
        <span>
          {shown.length} de {activity.length}
        </span>
        {visible < activity.length && (
          <Button variant="ghost" size="sm" onClick={() => setVisible((v) => v + 12)}>
            Mostrar mais
          </Button>
        )}
        {visible > historyPage && (
          <Button variant="ghost" size="sm" onClick={() => setVisible(historyPage)}>
            Recolher
          </Button>
        )}
      </div>
    </div>
  );
}
