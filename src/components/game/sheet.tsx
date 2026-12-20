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
  ListChecks,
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
  appliedConditionsQuery,
} from "@/lib/game.queries";
import { ConditionChips, useRemoveCondition } from "./conditions";
import { originByName, origins } from "@/lib/catalog/origins";
import { classCatalog } from "@/lib/catalog/classes";
import { BookCatalogDialog, type BookEntry } from "./book-catalog";
import { equipmentEntries, powerEntries, ritualEntries } from "./book-entries";
import {
  DescriptionPanel,
  EditorSection,
  ModificationsPanel,
  ProficiencyEditor,
  WeaponFields,
} from "./item-parts";
import {
  FilterChips,
  OnUseEditor,
  TrackPanel,
  TurnPanel,
  UseItemDialog,
  elementOptions,
  powerFilterOptions,
  powerMatches,
  sectionOptions,
  type PowerFilter,
} from "./sheet-organize";
import {
  saveCharacter,
  saveCharacterResources,
  deleteCharacter,
  createRoll,
  createMasterRoll,
  useCharacterItem,
  useRitualVersion,
  useConsumable,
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
  blankItem,
  categoryLabels,
  creditLevels,
  ranks,
  currentRank,
  rankByPrestige,
  lifeState,
  sanityState,
  attackBonuses,
  attackSkillName,
  criticalDamage,
  criticalText,
  totalResistances,
  defensiveReactions,
  ritualDc,
  versionCosts,
  canPay,
  payCosts,
  skillTraits,
  damageTypes,
  ritualElements,
  rangeOptions,
  conditionModifiers,
  conditionDice,
  loadPenalty,
  weaponDamage,
  sheetModifiers,
  effectiveItem,
  lacksProficiency,
  secondaryDamage,
  splitDamageResult,
  damageSummary,
  modificationTotals,
  weaponTypeLabels,
  proficiencyLabels,
  gripLabels,
  itemSection,
  isSustained,
  hasOnUse,
  applyOnUse,
  describeOnUse,
  itemSections,
  type ItemSection,
  conditionTestBonus,
  type RitualVersion,
  type RollResult,
} from "@/lib/game";
import { CriticalState, InventoryStatus, ResistanceChips, ResistanceEditor } from "./sheet-parts";
import { validateExpression, rollDice } from "@/lib/dice";
import { supabase } from "@/integrations/supabase/client";
import { Field, Choice, NumberInput } from "./fields";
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
  /** No celular a ficha mostra uma parte por vez: status, perícias ou a aba escolhida. */
  const [mobileView, setMobileView] = useState<"status" | "pericias" | "ficha">("status");
  const mobileNav = useRef<HTMLElement>(null);
  function showMobile(view: "status" | "pericias" | "ficha", nextTab?: Item["kind"] | "descricao") {
    setMobileView(view);
    if (nextTab) setTab(nextTab);
    const nav = mobileNav.current;
    // Volta para o começo da parte escolhida se a pessoa já tinha rolado para baixo.
    if (nav && nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ block: "start" });
  }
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
  const [hudOpen, setHudOpen] = useState<string | null>(null);
  const [invSection, setInvSection] = useState<"todos" | ItemSection>("todos");
  const [ritualCircle, setRitualCircle] = useState(0);
  const [ritualElement, setRitualElement] = useState("");
  const [powerFilter, setPowerFilter] = useState<PowerFilter>("todos");
  const [useTarget, setUseTarget] = useState<Item | null>(null);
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
  const applyItem = useServerFn(useCharacterItem);
  const applyVersion = useServerFn(useRitualVersion);
  const applyConsumable = useServerFn(useConsumable);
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
                activeEffects: known.sheet.activeEffects,
                tempPoints: known.sheet.tempPoints,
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
  /** Dano/gasto pelos botões −1/−5: consome primeiro os pontos temporários. */
  function lose(key: "life" | "sanity" | "effort", amount: number) {
    const paid = payCosts(ch.sheet, { life: 0, sanity: 0, effort: 0, [key]: amount });
    patchSheet({
      tempPoints: paid.tempPoints,
      resources: {
        ...ch.sheet.resources,
        [key]: {
          ...paid.resources[key],
          current: clampResource(paid.resources[key].current, paid.resources[key].max),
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
  async function doRoll(
    label: string,
    exp: string,
    bonuses: RollBonus[] = [],
    threat = 20,
  ): Promise<RollResult | null> {
    let handle: ReturnType<typeof dice.begin> | null = null;
    try {
      validateExpression(exp);
      setRolling(true);
      handle = dice.begin(viewer ? `${label} · teste, não registrado` : label, exp, bonuses, {
        threat,
      });
      if (viewer) {
        const result = rollDice(exp);
        void handle.finish(result);
        return result;
      } else if (master && !editable) {
        const result = await masterRoll({ data: { character_id: ch.id, label, expression: exp } });
        void handle.finish(result.result);
        await qc.invalidateQueries({ queryKey: ["rolls"] });
        return result.result;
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
        return result;
      } else {
        const result = await roll({
          data: { character_id: ch.id, label, expression: exp, audience },
        });
        void handle.finish(result.result);
        await qc.invalidateQueries({ queryKey: ["rolls"] });
        return result.result;
      }
    } catch (e) {
      handle?.cancel();
      toast.error(e instanceof Error ? e.message : "Não foi possível rolar.");
      return null;
    } finally {
      setRolling(false);
    }
  }
  /** O d20 que valeu no teste (maior, ou menor com atributo 0). */
  function keptD20(result: RollResult) {
    const body = result.output.slice(result.output.indexOf(":") + 1);
    const first = /\[([^\]]*)\]/.exec(body)?.[1] ?? "";
    const kept = first
      .split(",")
      .map((entry) => entry.trim())
      .filter((entry) => entry && !/d$/.test(entry))
      .map((entry) => Number.parseInt(entry, 10))
      .filter((value) => !Number.isNaN(value));
    return kept.length ? Math.max(...kept) : null;
  }
  async function attack(raw: Item) {
    const weapon = effectiveItem(raw);
    const skillName = attackSkillName(weapon);
    const bonuses = [...attackBonuses(s, raw), ...conditionBonus(skillName ?? undefined)];
    const total = bonuses.reduce((sum, bonus) => sum + bonus.value, 0);
    const noProficiency = lacksProficiency(s, raw);
    const extraDice = modificationTotals(raw).attackDice - (noProficiency ? 2 : 0);
    const notes = [
      noProficiency ? "sem proficiência −2d20" : "",
      modificationTotals(raw).attackDice
        ? `melhorias ${extraDice > 0 ? "+" : ""}${modificationTotals(raw).attackDice}d20`
        : "",
    ].filter(Boolean);
    const result = await doRoll(
      `Ataque: ${weapon.name}${notes.length ? ` (${notes.join(", ")})` : ""}`,
      attributeExpression(diceOf(weapon.testAttribute, skillName, true) + extraDice, total),
      bonuses,
      weapon.threat,
    );
    const natural = result ? keptD20(result) : null;
    if (natural !== null && natural >= weapon.threat && weapon.expression) {
      const second = secondaryDamage(raw, true);
      toast.success(`Crítico com ${weapon.name}!`, {
        description: `Dano ×${weapon.multiplier}: ${weaponDamage(s, raw, true)}${second ? ` + ${second}${raw.secondaryType ? ` ${raw.secondaryType}` : ""}` : ""}`,
        action: {
          label: "Rolar dano crítico",
          onClick: () => void rollDamage(weapon, true),
        },
        duration: 12000,
      });
    }
  }
  async function rollDamage(weapon: Item, critical = false) {
    const main = weaponDamage(s, weapon, critical);
    const second = secondaryDamage(weapon, critical);
    const types = second
      ? ` (${weapon.damageType || "principal"} + ${weapon.secondaryType || "secundário"})`
      : weapon.damageType
        ? ` (${weapon.damageType})`
        : "";
    const result = await doRoll(
      `${critical ? "Dano crítico" : "Dano"}: ${weapon.name}${types}`,
      second ? `${main}+${second}` : main,
    );
    if (result && second) {
      const parts = splitDamageResult(main, result.output);
      if (parts)
        toast.message(`${weapon.name}: ${result.total} de dano`, {
          description: `${parts.main} ${weapon.damageType || "principal"} + ${parts.secondary} ${weapon.secondaryType || "secundário"}`,
          duration: 10000,
        });
    }
    return result;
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
  /** Depois de usar: soma os PE no turno e põe no HUD o que é sustentado. */
  function afterUse(target: Item, costs: { effort: number }) {
    patchSheet({
      turnSpent: Math.min(999, latest.current.sheet.turnSpent + costs.effort),
      ...(isSustained(target)
        ? {
            activeEffects: [
              ...latest.current.sheet.activeEffects.filter((effect) => effect.source !== target.id),
              {
                id: crypto.randomUUID(),
                name: target.name,
                kind: "sustentado" as const,
                upkeep: target.kind === "rituais" && !target.sustained ? 1 : target.upkeep,
                effects: [],
                duration: target.duration,
                source: target.id,
              },
            ].slice(-30),
          }
        : {}),
    });
    if (isSustained(target))
      toast.message(`${target.name} está ativo no HUD`, {
        description:
          "Ele cobra PE no início de cada turno. Use “Novo turno” para pagar ou encerre quando acabar.",
      });
  }
  /** Consumível com "ao usar": em você ou em outro agente da campanha. */
  async function doConsume(target: Item, targetId: string) {
    setUseTarget(null);
    if (example) {
      const amount =
        target.onUse.resource && target.onUse.amount
          ? /d/i.test(target.onUse.amount)
            ? rollDice(target.onUse.amount.replace(/\s/g, "")).total
            : Number(target.onUse.amount) || 0
          : 0;
      setCh((prev) => ({
        ...prev,
        sheet: applyOnUse(
          {
            ...prev.sheet,
            items: prev.sheet.items.map((entry) =>
              entry.id === target.id && entry.itemType === "consumable"
                ? { ...entry, quantity: Math.max(0, entry.quantity - 1) }
                : entry,
            ),
          },
          target,
          amount,
        ),
      }));
      toast.success(`${target.name} usado${amount ? `: ${amount}` : ""}.`);
      return;
    }
    setUsingItem(target.id);
    try {
      if (JSON.stringify(latest.current) !== baseline.current) await persist(latest.current);
      const result = await applyConsumable({
        data: { character_id: ch.id, item_id: target.id, target_id: targetId },
      });
      baseline.current = JSON.stringify(result.saved);
      latest.current = result.saved;
      setCh(result.saved);
      await qc.invalidateQueries({ queryKey: ["itemUses"] });
      toast.success(
        `${target.name} usado${result.target ? ` em ${result.target.name}` : ""}${result.amount ? `: ${result.amount}` : ""}.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível usar o item.");
    } finally {
      setUsingItem(null);
    }
  }
  async function doUseItem(target: Item, version: RitualVersion = "normal") {
    const costs = versionCosts(target, version);
    const payable = version === "normal" ? canUseItem(s, target) : canPay(s, costs);
    if (!editable || usingItem || !payable) {
      if (!payable) toast.error("Recursos insuficientes ou consumível esgotado.");
      return;
    }
    const usedName =
      version === "normal"
        ? target.name
        : `${target.name} (${version === "discente" ? "Discente" : "Verdadeiro"})`;
    if (example) {
      setCh((prev) => ({
        ...prev,
        sheet:
          version === "normal" ? consumeItem(prev.sheet, target.id) : payCosts(prev.sheet, costs),
      }));
      setExampleUses((prev) => [
        {
          id: crypto.randomUUID(),
          owner_id: "example",
          character_id: "example",
          campaign_id: null,
          character_name: ch.name,
          item_id: target.id,
          item_name: usedName,
          item_kind: target.kind,
          costs,
          quantity_used: version === "normal" && target.itemType === "consumable" ? 1 : 0,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast.success(`${usedName} usado.`);
      afterUse(target, costs);
      return;
    }
    setUsingItem(target.id);
    try {
      if (JSON.stringify(latest.current) !== baseline.current) await persist(latest.current);
      const before = latest.current;
      const saved =
        version === "normal"
          ? await applyItem({ data: { character_id: ch.id, item_id: target.id } })
          : await applyVersion({ data: { character_id: ch.id, item_id: target.id, version } });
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
      toast.success(`${usedName} usado. Os custos foram descontados.`);
      afterUse(target, costs);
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
  const [bookOpen, setBookOpen] = useState(false);
  const [bookTrack, setBookTrack] = useState("");
  function addFromBook(entry: BookEntry) {
    const { kind, ...rest } = entry.item;
    patchSheet({ items: [...s.items, blankItem(kind, rest)] });
    toast.success(`${entry.name} adicionado.`);
  }
  /** Origem do livro: marca as perícias como treinadas e adiciona o poder em Poderes. */
  function applyOrigin(name: string) {
    const origin = originByName(name);
    if (!origin) return;
    const skills = s.skills.map((skill) =>
      origin.skills.includes(skill.name) && skill.training < 5 ? { ...skill, training: 5 } : skill,
    );
    const has = s.items.some(
      (entry) => entry.kind === "habilidades" && entry.name === origin.power,
    );
    const items = has
      ? s.items
      : [
          ...s.items,
          blankItem("habilidades", {
            name: origin.power,
            description: `Poder de origem (${origin.name}). ${origin.description}`,
            weight: 0,
          }),
        ];
    patchSheet({ origin: origin.name, skills, items });
    toast.success(
      `${origin.name}: ${origin.skills.length ? `${origin.skills.join(" e ")} treinadas` : "escolha duas perícias com o mestre"}, poder ${origin.power} em Poderes.`,
    );
  }
  function newItem() {
    const kind = tab === "descricao" ? "combate" : tab;
    setItem({ ...blankItem(kind), name: "" });
  }
  function saveItem() {
    if (!item || !item.name.trim()) return;
    try {
      if (item.expression) validateExpression(item.expression);
      if (item.secondaryDamage) validateExpression(item.secondaryDamage);
      const exists = ch.sheet.items.some((x) => x.id === item.id);
      patchSheet({
        items: exists
          ? ch.sheet.items.map((x) => (x.id === item.id ? item : x))
          : [...ch.sheet.items, item],
      });
      setItem(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Expressão inválida.");
    }
  }
  const s = ch.sheet;
  // Fotos e anexos salvos vêm assinados pelo servidor (dono, mestre ou colega, conforme o acesso);
  // os recém-enviados no editor ainda estão só na pasta do dono e são assinados por ele.
  const savedFiles = useItemFiles(ch.id, s.items, !example);
  const { data: campaignApplied = [] } = useQuery({
    ...appliedConditionsQuery(ch.campaign_id ?? "none"),
    enabled: !example && !!ch.campaign_id,
    refetchInterval: 15000,
  });
  const applied = campaignApplied.filter((entry) => entry.character_id === ch.id);
  const mods = sheetModifiers(s, applied);
  const removeApplied = useRemoveCondition(ch.campaign_id ?? "none");
  /** Dados de d20 do atributo já com as condições. */
  const diceOf = (attribute: Attribute, skill?: string | null, isAttack = false) =>
    effectiveAttribute(s, attribute) + conditionDice(mods, attribute, skill, isAttack);
  const carga = loadPenalty(s);
  /** Penalidade de carga nas perícias marcadas (proteção pesada, sobrecarga). */
  const loadBonus = (skill: string): RollBonus[] =>
    skillTraits[skill]?.load && carga.skills ? [{ label: "Carga", value: -carga.skills }] : [];
  const conditionBonus = (skill?: string): RollBonus[] => {
    const value = conditionTestBonus(mods, skill);
    return value ? [{ label: "Condições", value }] : [];
  };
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
  const { data: useCampaign } = useQuery({
    ...campaignQuery(ch.campaign_id ?? "none"),
    enabled: useTarget !== null && !!ch.campaign_id,
  });
  const useTargets = [...(useCampaign?.characters ?? []), ...(useCampaign?.teammates ?? [])]
    .filter(
      (entry, index, list) =>
        entry.id !== ch.id && list.findIndex((x) => x.id === entry.id) === index,
    )
    .map((entry) => ({ id: entry.id, name: entry.name, player: entry.sheet.player }));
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
  const tabItems = s.items.filter((entry) => entry.kind === tab);
  const visibleItems = tabItems.filter(
    (entry) =>
      (tab !== "inventario" || invSection === "todos" || itemSection(entry) === invSection) &&
      (tab !== "rituais" ||
        ((!ritualCircle || entry.circle === ritualCircle) &&
          (!ritualElement || entry.element.includes(ritualElement)))) &&
      (tab !== "habilidades" || powerMatches(entry, powerFilter)),
  );
  const orderedItems =
    tab === "rituais"
      ? [...visibleItems].sort(
          (a, b) => a.circle - b.circle || a.name.localeCompare(b.name, "pt-BR"),
        )
      : visibleItems;
  const equipmentDefense = equippedItems.reduce(
    (total, entry) => total + effectiveItem(entry).defenseBonus,
    0,
  );
  const effortLimit = effortLimitPerTurn(s);
  const load = carriedLoad(s);
  const capacity = carryCapacity(s);
  const overloaded = load > capacity;
  const rank = currentRank(s);
  const lifeNow = lifeState(s);
  const sanityNow = sanityState(s);
  const resistances = totalResistances(s);
  const reactions = defensiveReactions(s);
  const dc = ritualDc(s);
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
  // Ao sair de Morrendo/Enlouquecendo (curado pelo mestre ou pelo dono), a contagem recomeça.
  useEffect(() => {
    if (!editable) return;
    const patch: Partial<Sheet> = {};
    if (lifeNow !== "morrendo" && s.dying > 0) patch.dying = 0;
    if (sanityNow !== "enlouquecendo" && s.maddening > 0) patch.maddening = 0;
    if (Object.keys(patch).length) patchSheet(patch);
  }, [editable, lifeNow, sanityNow, s.dying, s.maddening]);
  return (
    <main className="sheet-page" data-mobile-view={mobileView}>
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
            <span title={`Prestígio ${s.prestige}`}>{rank.name}</span>
          </div>
          {applied.length > 0 && (
            <div className="sheet-conditions">
              <span className="field-caption">CONDIÇÕES</span>
              <ConditionChips
                applied={applied}
                {...(master ? { onRemove: (entry) => void removeApplied(entry) } : {})}
              />
            </div>
          )}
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
      <nav className="mobile-sheet-nav" aria-label="Partes da ficha" ref={mobileNav}>
        <button
          type="button"
          className={mobileView === "status" ? "active" : ""}
          aria-current={mobileView === "status" ? "page" : undefined}
          onClick={() => showMobile("status")}
        >
          <Heart size={13} />
          Status
        </button>
        <button
          type="button"
          className={mobileView === "pericias" ? "active" : ""}
          aria-current={mobileView === "pericias" ? "page" : undefined}
          onClick={() => showMobile("pericias")}
        >
          <ListChecks size={13} />
          Perícias
        </button>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={mobileView === "ficha" && tab === id ? "active" : ""}
            aria-current={mobileView === "ficha" && tab === id ? "page" : undefined}
            onClick={() => showMobile("ficha", id)}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </nav>
      <section className="equipment-hud" aria-labelledby="equipment-title">
        <div className="section-label">
          <h2 id="equipment-title">Equipamentos em uso</h2>
          <span>
            <Backpack size={14} /> {equippedItems.length.toString().padStart(2, "0")}
          </span>
        </div>
        <TurnPanel sheet={s} limit={effortLimit} editable={editable} onPatch={patchSheet} />
        {equippedItems.length === 0 ? (
          <p className="equipment-empty">
            Nenhum equipamento em uso. Equipe armas e proteções pelas abas Combate e Inventário.
          </p>
        ) : (
          <div className="equipment-grid">
            {equippedItems.map((entry) => {
              const e = effectiveItem(entry);
              const open = hudOpen === entry.id;
              const weapon = entry.kind === "combate";
              return (
                <article className={`equipment-card ${open ? "open" : ""}`} key={entry.id}>
                  <span className="equipment-icon">
                    {entry.image && itemImages[entry.image] ? (
                      <img
                        src={itemImages[entry.image]}
                        alt=""
                        className={isCutout(entry.image) ? "cutout" : ""}
                      />
                    ) : weapon ? (
                      <Swords size={17} />
                    ) : (
                      <ShieldCheck size={17} />
                    )}
                  </span>
                  <button
                    type="button"
                    className="equipment-main"
                    aria-expanded={open}
                    title={open ? "Esconder detalhes" : "Ver detalhes"}
                    onClick={() => setHudOpen(open ? null : entry.id)}
                  >
                    <h3>{entry.name}</h3>
                    <span className="equipment-stats">
                      {entry.expression && <strong>{damageSummary(entry)}</strong>}
                      {weapon && entry.expression && <span>{criticalText(e)}</span>}
                      {!weapon && entry.critical && <span>Crítico {entry.critical}</span>}
                      {e.defenseBonus !== 0 && (
                        <strong>
                          Defesa {e.defenseBonus > 0 ? "+" : ""}
                          {e.defenseBonus}
                        </strong>
                      )}
                      {Object.entries(entry.resistances).map(([type, value]) => (
                        <span key={type}>
                          RD {type} {value}
                        </span>
                      ))}
                    </span>
                  </button>
                  <div className="equipment-actions">
                    {weapon && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Atacar com ${entry.name}`}
                        aria-label={`Atacar com ${entry.name}`}
                        disabled={rolling}
                        onClick={() => void attack(entry)}
                      >
                        <Swords />
                      </Button>
                    )}
                    {weapon && entry.expression && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Rolar dano de ${entry.name}`}
                        aria-label={`Rolar dano de ${entry.name} pelo HUD`}
                        disabled={rolling}
                        onClick={() => void rollDamage(entry)}
                      >
                        <Dices />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      title={`Desequipar ${entry.name}`}
                      aria-label={`Desequipar ${entry.name}`}
                      disabled={!editable}
                      onClick={() => toggleEquipment(entry.id)}
                    >
                      <X />
                    </Button>
                  </div>
                  {open && (
                    <div className="equipment-details">
                      {entry.modifications.length > 0 && (
                        <p>
                          <strong>Melhorias:</strong>{" "}
                          {entry.modifications.map((mod) => mod.name).join(", ")}
                        </p>
                      )}
                      <p>{entry.description || "Sem descrição."}</p>
                    </div>
                  )}
                </article>
              );
            })}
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
                aria-label={`Rolar ${attributeNames[key]}: ${diceOf(key)}`}
                disabled={rolling}
                onClick={() => {
                  const extra = conditionBonus();
                  void doRoll(
                    attributeNames[key],
                    attributeExpression(diceOf(key), extra[0]?.value ?? 0),
                    extra,
                  );
                }}
              >
                <strong>{diceOf(key)}</strong>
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
              <strong>{s.defense + mods.defense - carga.defense}</strong>
            </div>
            <div>
              <Footprints size={17} />
              <span>Deslocamento</span>
              <strong>
                {Math.max(0, s.movement + mods.movement - carga.movement)}
                <small> m</small>
              </strong>
            </div>
          </div>
          <div className="reaction-row">
            <span
              className={reactions.dodgeTrained ? "" : "untrained"}
              title="Reação Esquiva: soma Reflexos na Defesa contra um ataque"
            >
              Esquiva <strong>{reactions.dodge + mods.defense - carga.defense}</strong>
            </span>
            <span
              className={reactions.blockTrained ? "" : "untrained"}
              title="Reação Bloqueio: resistência a dano igual ao bônus de Fortitude contra um ataque corpo a corpo"
            >
              Bloqueio <strong>RD {reactions.block}</strong>
            </span>
            <span
              className={
                s.skills.some((x) => x.name === "Luta" && x.training > 0) ? "" : "untrained"
              }
              title="Contra-ataque (treinado em Luta): quando um ataque corpo a corpo erra você, gaste uma reação para atacar de volta"
            >
              Contra-ataque
            </span>
          </div>
          <ResistanceChips values={resistances} />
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
                    {key === "life" && lifeNow === "machucado" && (
                      <em className="state-tag">Machucado</em>
                    )}
                    {key === "sanity" && sanityNow === "perturbado" && (
                      <em className="state-tag">Perturbado</em>
                    )}
                  </span>
                  <span>
                    {s.resources[key].current} <small>/ {s.resources[key].max}</small>
                    {s.tempPoints[key] > 0 && (
                      <small className="temp-points" title="Pontos temporários: gastos primeiro">
                        {" "}
                        +{s.tempPoints[key]} temp
                      </small>
                    )}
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
                      onClick={() => lose(key, -step)}
                    >
                      {step === -5 ? "−5" : "−1"}
                    </Button>
                  ))}
                  <NumberInput
                    aria-label={label}
                    min={0}
                    max={s.resources[key].max}
                    value={s.resources[key].current}
                    disabled={!resourceEditable}
                    onValueChange={(text) => resource(key, Number(text))}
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
                {key === "life" && lifeNow === "morrendo" && (
                  <CriticalState
                    kind="life"
                    turns={s.dying}
                    editable={editable}
                    onChange={(dying) => patchSheet({ dying })}
                  />
                )}
                {key === "sanity" && sanityNow === "enlouquecendo" && (
                  <CriticalState
                    kind="sanity"
                    turns={s.maddening}
                    editable={editable}
                    onChange={(maddening) => patchSheet({ maddening })}
                  />
                )}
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
                  className={`skill-row ${skill.training > 0 ? "trained" : ""} ${
                    skillTraits[skill.name]?.trainedOnly && skill.training === 0 ? "locked" : ""
                  }`}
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
                          diceOf(skill.attribute, skill.name),
                          skill.training +
                            skill.bonus +
                            conditionTestBonus(mods, skill.name) +
                            (loadBonus(skill.name)[0]?.value ?? 0),
                        ),
                        [
                          ...skillRollBonuses(skill),
                          ...conditionBonus(skill.name),
                          ...loadBonus(skill.name),
                        ],
                      )
                    }
                  >
                    <SkillBadge name={skill.name} attribute={skill.attribute} />
                    <span>{skill.name}</span>
                    {skillTraits[skill.name]?.trainedOnly && (
                      <sup className="skill-mark" title="Somente treinada">
                        *
                      </sup>
                    )}
                    {skillTraits[skill.name]?.load && (
                      <sup
                        className={`skill-mark ${carga.skills ? "alert" : ""}`}
                        title={
                          carga.skills
                            ? `Penalidade de carga: –${carga.skills} neste teste`
                            : "Sofre penalidade de carga"
                        }
                      >
                        +
                      </sup>
                    )}
                    {skillTraits[skill.name]?.kit && (
                      <sup className="skill-mark" title="Exige kit de perícia (–5 sem ele)">
                        k
                      </sup>
                    )}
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
                  <NumberInput
                    aria-label={`Bônus ${skill.name}`}
                    min={-99}
                    max={99}
                    value={skill.bonus}
                    disabled={!editable}
                    onValueChange={(text) =>
                      patchSheet({
                        skills: s.skills.map((x) =>
                          x.name === skill.name
                            ? { ...x, bonus: Math.max(-99, Math.min(99, Number(text))) }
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
            usar outro no teste. <b>*</b> somente treinada · <b>+</b> penalidade de carga · <b>k</b>{" "}
            exige kit.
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
              <div className="content-heading-actions">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!editable}
                  onClick={() => {
                    setBookTrack(s.track);
                    setBookOpen(true);
                  }}
                >
                  <BookOpen />
                  Do livro
                </Button>
                <Button variant="outline" size="sm" disabled={!editable} onClick={newItem}>
                  <Plus />
                  Adicionar
                </Button>
              </div>
            )}
          </div>
          {tab === "inventario" && <InventoryStatus sheet={s} load={load} capacity={capacity} />}
          {tab === "inventario" && (
            <FilterChips
              label="Seções do inventário"
              value={invSection}
              onChange={setInvSection}
              className="sub-tabs"
              options={sectionOptions.map((option) => ({
                ...option,
                count:
                  option.value === "todos"
                    ? tabItems.length
                    : tabItems.filter((entry) => itemSection(entry) === option.value).length,
              }))}
            />
          )}
          {tab === "rituais" && (
            <div className="ritual-filters">
              <FilterChips
                label="Círculo"
                value={ritualCircle}
                onChange={setRitualCircle}
                options={[0, 1, 2, 3, 4].map((value) => ({
                  value,
                  label: value ? `${value}º` : "Todos",
                  count: value
                    ? tabItems.filter((entry) => entry.circle === value).length
                    : tabItems.length,
                }))}
              />
              <FilterChips
                label="Elemento"
                value={ritualElement}
                onChange={setRitualElement}
                className="elements"
                options={elementOptions.map((value) => ({
                  value,
                  label: value || "Todos",
                  count: value
                    ? tabItems.filter((entry) => entry.element.includes(value)).length
                    : tabItems.length,
                }))}
              />
            </div>
          )}
          {tab === "habilidades" && (
            <>
              <TrackPanel
                sheet={s}
                editable={editable}
                onAdd={(entry) => {
                  const { kind, ...rest } = entry;
                  patchSheet({ items: [...s.items, blankItem(kind, rest)] });
                  toast.success(`${entry.name} adicionado.`);
                }}
                onChooseTrack={() => setEdit(true)}
              />
              <FilterChips
                label="Tipo de poder"
                value={powerFilter}
                onChange={setPowerFilter}
                options={powerFilterOptions.map((option) => ({
                  ...option,
                  count: tabItems.filter((entry) => powerMatches(entry, option.value)).length,
                }))}
              />
            </>
          )}
          {tab === "rituais" && (
            <p
              className="ritual-dc"
              title={`10 + limite de PE por turno (${effortLimit}) + Presença (${effectiveAttribute(s, "PRE")})${s.ritualDcBonus ? ` + bônus (${s.ritualDcBonus})` : ""}`}
            >
              <ScrollText size={13} />
              DT dos seus rituais: <strong>{dc}</strong>
            </p>
          )}
          {tab === "descricao" ? (
            <DescriptionPanel sheet={s} editable={editable} onPatch={patchSheet} />
          ) : (
            <div className="sheet-items">
              {orderedItems.map((i, index, list) => (
                <Fragment key={i.id}>
                  {tab === "rituais" &&
                    new Set(list.map((entry) => entry.circle)).size > 1 &&
                    (index === 0 || list[index - 1]?.circle !== i.circle) && (
                      <h3 className="item-group">{i.circle}º círculo</h3>
                    )}
                  <article className="sheet-item">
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
                          {(() => {
                            const e = effectiveItem(i);
                            const slots = `${e.weight} espaço${e.weight === 1 ? "" : "s"}`;
                            return (
                              <>
                                {(tab === "combate" || tab === "inventario") && (
                                  <span className="item-category" title="Categoria do item">
                                    CAT. {categoryLabels[e.category]}
                                  </span>
                                )}
                                {tab === "rituais" && (
                                  <span className="item-kind">
                                    {i.circle}º CÍRCULO
                                    {i.element ? ` · ${i.element.toUpperCase()}` : ""}
                                  </span>
                                )}
                                {tab === "inventario" && i.itemType !== "equipment" && (
                                  <span className="item-kind">
                                    {i.itemType === "consumable"
                                      ? "CONSUMÍVEL"
                                      : i.itemType === "document"
                                        ? "DOCUMENTO"
                                        : "ITEM COMUM"}
                                  </span>
                                )}
                                {tab === "combate" && i.expression && (
                                  <span>
                                    <strong>{damageSummary(i)}</strong>
                                  </span>
                                )}
                                {tab !== "combate" && i.expression && (
                                  <span>
                                    {tab === "rituais" ? "Efeito" : "Dano"}:{" "}
                                    <strong>{e.expression}</strong>
                                  </span>
                                )}
                                {tab === "combate" && i.expression && (
                                  <span>{criticalText(e)}</span>
                                )}
                                {tab !== "combate" && i.critical && (
                                  <span>Crítico: {i.critical}</span>
                                )}
                                {tab === "combate" && e.range && e.range !== "Corpo a corpo" && (
                                  <span>{e.range}</span>
                                )}
                                {Object.entries(i.resistances).map(([type, value]) => (
                                  <span key={type}>
                                    RD {type} {value}
                                  </span>
                                ))}
                                {isUsableItem(i) && <span>Custo: {formatCosts(itemCosts(i))}</span>}
                                {isUsableItem(i) && i.cost > effortLimit && (
                                  <span className="text-destructive">
                                    Acima do limite de PE por turno
                                  </span>
                                )}
                                {isEquipment(i) && e.defenseBonus !== 0 && (
                                  <span>
                                    Defesa {e.defenseBonus > 0 ? "+" : ""}
                                    {e.defenseBonus}
                                  </span>
                                )}
                                {(tab === "inventario" || i.itemType === "consumable") && (
                                  <span>
                                    {i.quantity} un. · {slots}/un.
                                  </span>
                                )}
                                {tab === "combate" && i.itemType !== "consumable" && (
                                  <span>{slots}</span>
                                )}
                                {i.modifications.length > 0 && (
                                  <span
                                    className="item-mods"
                                    title={i.modifications.map((mod) => mod.name).join(", ")}
                                  >
                                    {i.modifications.length === 1
                                      ? i.modifications[0]?.name
                                      : `${i.modifications.length} melhorias`}
                                  </span>
                                )}
                                {tab === "combate" && lacksProficiency(s, i) && (
                                  <span
                                    className="item-warning"
                                    title="Sem proficiência: −2 dados no ataque"
                                  >
                                    Sem proficiência
                                  </span>
                                )}
                              </>
                            );
                          })()}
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
                            title={hasOnUse(i) ? describeOnUse(i.onUse) : undefined}
                            onClick={() =>
                              hasOnUse(i) && i.kind === "inventario"
                                ? setUseTarget(i)
                                : void doUseItem(i)
                            }
                          >
                            {usingItem === i.id ? (
                              <LoaderCircle className="animate-spin" />
                            ) : (
                              <Play />
                            )}
                            Usar
                          </Button>
                        )}
                        {i.kind === "rituais" &&
                          (
                            [
                              ["discente", "Discente", i.discentCost],
                              ["verdadeiro", "Verdadeiro", i.trueCost],
                            ] as const
                          )
                            .filter(([, , extra]) => extra > 0)
                            .map(([version, label, extra]) => (
                              <Button
                                key={version}
                                variant="outline"
                                size="sm"
                                className="item-use-button"
                                title={`${label}: ${formatCosts(versionCosts(i, version))}${versionCosts(i, version).effort > effortLimit ? " · acima do limite de PE por turno" : ""}`}
                                disabled={
                                  !editable ||
                                  usingItem !== null ||
                                  !canPay(s, versionCosts(i, version))
                                }
                                onClick={() => void doUseItem(i, version)}
                              >
                                {label} <small>+{extra}</small>
                              </Button>
                            ))}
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
                            title={`Teste de ataque ${i.name}${attackSkillName(i) ? ` (${attackSkillName(i)})` : ""}`}
                            aria-label={`Teste de ataque ${i.name}`}
                            disabled={rolling}
                            onClick={() => void attack(i)}
                          >
                            <Swords />
                          </Button>
                        )}
                        {i.expression && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title={
                              tab === "combate" ? `Rolar dano de ${i.name}` : `Rolar ${i.name}`
                            }
                            aria-label={
                              tab === "combate" ? `Rolar dano de ${i.name}` : `Rolar ${i.name}`
                            }
                            disabled={rolling}
                            onClick={() =>
                              void (tab === "combate"
                                ? rollDamage(i)
                                : doRoll(i.name, i.expression))
                            }
                          >
                            <Dices />
                          </Button>
                        )}
                        {tab === "combate" && i.expression && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="crit-damage-button"
                            title={`Dano crítico de ${i.name}: ${weaponDamage(s, i, true)}${secondaryDamage(i, true) ? ` + ${secondaryDamage(i, true)}` : ""}`}
                            aria-label={`Rolar dano crítico de ${i.name}`}
                            disabled={rolling}
                            onClick={() => void rollDamage(i, true)}
                          >
                            <Dices />
                            <small>×{effectiveItem(i).multiplier}</small>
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
                      <div
                        className={`item-expanded ${i.image && itemImages[i.image] ? "with-photo" : ""}`}
                      >
                        <div>
                          <dl className="ritual-details">
                            {(i.kind === "rituais"
                              ? [
                                  ["Execução", i.execution],
                                  ["Alcance", i.range],
                                  ["Alvo", i.target],
                                  ["Duração", i.duration],
                                  ["Resistência", i.resistance],
                                ]
                              : i.kind === "combate" || i.kind === "inventario"
                                ? [
                                    ["Categoria", categoryLabels[effectiveItem(i).category]],
                                    [
                                      "Tipo",
                                      [
                                        i.weaponType ? weaponTypeLabels[i.weaponType] : "",
                                        i.proficiency ? proficiencyLabels[i.proficiency] : "",
                                        effectiveItem(i).grip
                                          ? gripLabels[effectiveItem(i).grip || "uma"]
                                          : "",
                                      ]
                                        .filter(Boolean)
                                        .join(" · "),
                                    ],
                                    ["Dano", i.kind === "combate" ? damageSummary(i) : ""],
                                    ["Alcance", effectiveItem(i).range],
                                    [
                                      "Crítico",
                                      i.kind === "combate" && i.expression
                                        ? criticalText(effectiveItem(i))
                                        : "",
                                    ],
                                    [
                                      "Ataque",
                                      i.kind === "combate" ? (attackSkillName(i) ?? "") : "",
                                    ],
                                    [
                                      "Espaços",
                                      effectiveItem(i).weight
                                        ? String(effectiveItem(i).weight)
                                        : "",
                                    ],
                                  ]
                                : []
                            )
                              .filter(([, value]) => value)
                              .map(([term, value]) => (
                                <div key={term}>
                                  <dt>{term}</dt>
                                  <dd>{value}</dd>
                                </div>
                              ))}
                          </dl>
                          <p className="item-description">
                            {i.description || "Sem informações adicionais."}
                          </p>
                          {i.modifications.length > 0 && (
                            <ul className="item-mod-notes">
                              {i.modifications.map((mod) => (
                                <li key={mod.id}>
                                  <strong>{mod.name}.</strong> {mod.description}
                                </li>
                              ))}
                            </ul>
                          )}
                          {i.kind === "rituais" && i.discentCost > 0 && (
                            <p className="item-description ritual-version">
                              <strong>Discente (+{i.discentCost} PE).</strong>{" "}
                              {i.discentText || "Sem descrição."}
                            </p>
                          )}
                          {i.kind === "rituais" && i.trueCost > 0 && (
                            <p className="item-description ritual-version">
                              <strong>Verdadeiro (+{i.trueCost} PE).</strong>{" "}
                              {i.trueText || "Sem descrição."}
                            </p>
                          )}
                        </div>
                        {i.image && itemImages[i.image] && (
                          <img
                            src={itemImages[i.image]}
                            alt={`Foto de ${i.name}`}
                            className={`item-photo-large ${isCutout(i.image) ? "cutout" : ""}`}
                          />
                        )}
                      </div>
                    )}
                  </article>
                </Fragment>
              ))}
              {orderedItems.length === 0 && (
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
            <div className="panel-dice-toggle">
              <DiceToggle />
            </div>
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
              label="Origem do livro (marca perícias e poder)"
              value=""
              disabled={!editable}
              onChange={applyOrigin}
              options={[
                { value: "", label: "Escolher…" },
                ...origins.map((origin) => ({
                  value: origin.name,
                  label: `${origin.name} — ${origin.skillsText}`,
                })),
              ]}
            />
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
            {classCatalog(s.className) ? (
              <Choice
                label="Trilha"
                value={
                  classCatalog(s.className)?.tracks.some((x) => x.name === s.track) || !s.track
                    ? s.track
                    : "__custom"
                }
                onChange={(track) => patchSheet({ track: track === "__custom" ? s.track : track })}
                options={[
                  { value: "", label: s.nex >= 10 ? "Escolha a trilha" : "Sem trilha (NEX 10%)" },
                  ...(classCatalog(s.className)?.tracks ?? []).map((x) => ({
                    value: x.name,
                    label: x.status ? `${x.name} (${x.status})` : x.name,
                  })),
                  ...(s.track && !classCatalog(s.className)?.tracks.some((x) => x.name === s.track)
                    ? [{ value: "__custom", label: `${s.track} (personalizada)` }]
                    : []),
                ]}
              />
            ) : (
              <Field label="Trilha" value={s.track} onChange={(track) => patchSheet({ track })} />
            )}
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
          <ProficiencyEditor sheet={s} onPatch={patchSheet} />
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
            <Field
              label="Bônus na DT dos rituais"
              type="number"
              value={s.ritualDcBonus}
              onChange={(v) =>
                patchSheet({ ritualDcBonus: Math.max(-99, Math.min(99, Number(v))) })
              }
            />
          </div>
          <div className="editor-help">
            <strong>Patente e prestígio</strong>
            <span>
              Pelo prestígio, a patente seria {rankByPrestige(s.prestige).name}. Escolha outra se a
              mesa decidir diferente. O limite de itens e o crédito vêm da patente.
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Field
              label="Pontos de prestígio"
              type="number"
              value={s.prestige}
              onChange={(v) =>
                patchSheet({ prestige: Math.max(0, Math.min(9999, Math.round(Number(v)) || 0)) })
              }
            />
            <Choice
              label="Patente"
              value={s.rank}
              onChange={(value) => patchSheet({ rank: value })}
              options={[
                { value: "", label: `Pelo prestígio (${rankByPrestige(s.prestige).name})` },
                ...ranks.map((option) => ({ value: option.name, label: option.name })),
              ]}
            />
            <Choice
              label="Limite de crédito"
              value={s.credit}
              onChange={(value) => patchSheet({ credit: value })}
              options={[
                { value: "", label: `Da patente (${rank.credit})` },
                ...creditLevels.map((level) => ({ value: level, label: level })),
              ]}
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {categoryLabels.slice(1).map((label, index) => (
              <Field
                key={label}
                label={`Ajuste cat. ${label}`}
                type="number"
                value={s.itemLimitBonus[index] ?? 0}
                onChange={(v) =>
                  patchSheet({
                    itemLimitBonus: s.itemLimitBonus.map((value, position) =>
                      position === index
                        ? Math.max(-9, Math.min(99, Math.round(Number(v)) || 0))
                        : value,
                    ),
                  })
                }
              />
            ))}
          </div>
          <div className="editor-help">
            <strong>Resistências a dano</strong>
            <span>
              Do próprio agente (poderes, rituais, regras da casa). As dos equipamentos em uso são
              somadas sozinhas.
            </span>
          </div>
          <ResistanceEditor
            value={s.resistances}
            onChange={(next) => patchSheet({ resistances: next })}
            disabled={!editable}
          />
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
                  <NumberInput
                    aria-label={`Bônus temporário de ${attributeNames[key]}`}
                    min={-10}
                    max={10}
                    disabled={!editable}
                    value={s.temporaryAttributes[key]}
                    onValueChange={(text) =>
                      patchSheet({
                        temporaryAttributes: {
                          ...s.temporaryAttributes,
                          [key]: Math.max(-10, Math.min(10, Number(text))),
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
        <DialogContent className="editor-modal item-editor">
          <DialogTitle>
            {s.items.some((i) => i.id === item?.id)
              ? `Editar ${item?.name ?? "registro"}`
              : "Novo registro"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Edite os dados do registro. Nada é fixo pelo catálogo.
          </DialogDescription>
          {item && (
            <>
              <div className="item-head">
                <button
                  type="button"
                  className={`item-photo ${item.image && isCutout(item.image) ? "cutout" : ""}`}
                  title={item.image ? "Trocar foto" : "Adicionar foto"}
                  aria-label={item.image ? "Trocar foto" : "Adicionar foto"}
                  disabled={!editable || example}
                  onClick={() => itemImageInput.current?.click()}
                >
                  {item.image && itemImages[item.image] ? (
                    <img src={itemImages[item.image]} alt={`Foto de ${item.name || "item"}`} />
                  ) : (
                    <Camera size={18} aria-hidden="true" />
                  )}
                </button>
                <div className="item-head-fields">
                  <Field
                    label="Nome"
                    value={item.name}
                    onChange={(name) => setItem({ ...item, name })}
                  />
                  {item.image && (
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => setItem({ ...item, image: "" })}
                    >
                      Remover foto
                    </button>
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
                <div className={`editor-row ${item.kind === "inventario" ? "three" : "two"}`}>
                  <Choice
                    label="Classificação"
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
                      { value: "equipment", label: "Equipamento" },
                      { value: "consumable", label: "Consumível" },
                      { value: "common", label: "Item comum" },
                      { value: "document", label: "Documento" },
                    ]}
                  />
                  <Choice
                    label={
                      item.modifications.length
                        ? `Categoria base (com melhorias: ${categoryLabels[effectiveItem(item).category]})`
                        : "Categoria"
                    }
                    value={String(item.category)}
                    onChange={(v) => setItem({ ...item, category: Number(v) })}
                    options={categoryLabels.map((label, value) => ({
                      value: String(value),
                      label: value === 0 ? "0 (não conta)" : label,
                    }))}
                  />
                  {item.kind === "inventario" && (
                    <Choice
                      label="Seção"
                      value={item.section}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          section:
                            v === "auto" ? "auto" : (itemSections.find((x) => x === v) ?? "auto"),
                        })
                      }
                      options={[
                        {
                          value: "auto",
                          label: `Auto (${sectionOptions.find((x) => x.value === itemSection({ ...item, section: "auto" }))?.label})`,
                        },
                        ...sectionOptions
                          .filter((x) => x.value !== "todos")
                          .map((x) => ({ value: x.value, label: x.label })),
                      ]}
                    />
                  )}
                </div>
              )}
              {item.kind === "combate" && (
                <WeaponFields
                  item={item}
                  setItem={setItem}
                  skills={s.skills}
                  lacksProficiency={lacksProficiency(s, item)}
                />
              )}
              {item.kind === "rituais" && (
                <>
                  <div className="editor-row three">
                    <Choice
                      label="Círculo"
                      value={String(item.circle)}
                      onChange={(v) => setItem({ ...item, circle: Number(v) })}
                      options={[1, 2, 3, 4].map((value) => ({
                        value: String(value),
                        label: `${value}º círculo`,
                      }))}
                    />
                    <Choice
                      label="Elemento"
                      value={item.element}
                      onChange={(element) => setItem({ ...item, element })}
                      options={[
                        { value: "", label: "—" },
                        ...ritualElements.map((value) => ({ value, label: value })),
                        ...(item.element &&
                        !(ritualElements as readonly string[]).includes(item.element)
                          ? [{ value: item.element, label: item.element }]
                          : []),
                      ]}
                    />
                    <Field
                      label="Dano/efeito (dados)"
                      value={item.expression}
                      onChange={(expression) => setItem({ ...item, expression })}
                    />
                  </div>
                  <div className="editor-row two">
                    <Field
                      label="Execução"
                      value={item.execution}
                      onChange={(execution) => setItem({ ...item, execution })}
                    />
                    <Field
                      label="Alcance"
                      value={item.range}
                      onChange={(range) => setItem({ ...item, range })}
                    />
                    <Field
                      label="Alvo / área"
                      value={item.target}
                      onChange={(target) => setItem({ ...item, target })}
                    />
                    <Field
                      label="Duração"
                      value={item.duration}
                      onChange={(duration) => setItem({ ...item, duration })}
                    />
                  </div>
                  <Field
                    label="Resistência (ex.: Vontade anula)"
                    value={item.resistance}
                    onChange={(resistance) => setItem({ ...item, resistance })}
                  />
                </>
              )}
              {item.kind === "habilidades" && (
                <div className="editor-row two">
                  <Field
                    label="Dados (opcional)"
                    value={item.expression}
                    onChange={(expression) => setItem({ ...item, expression })}
                  />
                  <Field
                    label="Crítico (opcional)"
                    value={item.critical}
                    onChange={(critical) => setItem({ ...item, critical })}
                  />
                </div>
              )}
              {(item.kind === "combate" || item.kind === "inventario") && (
                <div className="editor-row two">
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
                    label={
                      item.modifications.length && effectiveItem(item).weight !== item.weight
                        ? `Espaços (com melhorias: ${effectiveItem(item).weight})`
                        : "Espaços por unidade"
                    }
                    type="number"
                    value={item.weight}
                    onChange={(v) =>
                      setItem({ ...item, weight: Math.max(0, Math.min(999, Number(v))) })
                    }
                  />
                </div>
              )}
              {item.kind === "inventario" &&
                (item.itemType === "consumable" || hasOnUse(item) ? (
                  <OnUseEditor
                    value={item.onUse}
                    onChange={(onUse) => setItem({ ...item, onUse })}
                  />
                ) : (
                  item.itemType !== "document" && (
                    <EditorSection title="Ao usar" summary="opcional: cura, PE, bônus…">
                      <OnUseEditor
                        value={item.onUse}
                        onChange={(onUse) => setItem({ ...item, onUse })}
                      />
                    </EditorSection>
                  )
                ))}
              {(item.kind === "combate" ||
                (item.kind === "inventario" &&
                  (item.itemType === "equipment" || itemSection(item) === "municao"))) && (
                <ModificationsPanel item={item} setItem={setItem} section={itemSection(item)} />
              )}
              {isEquipment(item) && (
                <EditorSection
                  title="Defesa e proteção"
                  defaultOpen={item.kind === "inventario" && itemSection(item) === "protecao"}
                  summary={
                    [
                      item.defenseBonus
                        ? `Defesa ${item.defenseBonus > 0 ? "+" : ""}${item.defenseBonus}`
                        : "",
                      item.loadPenalty ? `carga −${item.loadPenalty}` : "",
                      ...Object.entries(item.resistances).map(
                        ([type, value]) => `RD ${type} ${value}`,
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ") || "nenhuma"
                  }
                >
                  <div className="editor-row two">
                    <Field
                      label="Bônus de Defesa equipado"
                      type="number"
                      value={item.defenseBonus}
                      onChange={(v) =>
                        setItem({ ...item, defenseBonus: Math.max(-99, Math.min(99, Number(v))) })
                      }
                    />
                    <Field
                      label="Penalidade de carga (pesada: 5)"
                      type="number"
                      value={item.loadPenalty}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          loadPenalty: Math.max(0, Math.min(20, Math.round(Number(v)) || 0)),
                        })
                      }
                    />
                  </div>
                  <span className="field-caption">Resistências a dano</span>
                  <ResistanceEditor
                    value={item.resistances}
                    onChange={(resistances) => setItem({ ...item, resistances })}
                  />
                </EditorSection>
              )}
              {(item.kind === "habilidades" || item.kind === "rituais") && (
                <div className="editor-row sustained">
                  <Choice
                    label="Fica ativo no HUD"
                    value={
                      item.sustained
                        ? "sim"
                        : item.kind === "rituais" && isSustained(item)
                          ? "auto"
                          : "nao"
                    }
                    onChange={(v) => setItem({ ...item, sustained: v === "sim" })}
                    options={[
                      {
                        value: "nao",
                        label: item.kind === "rituais" ? "Pela duração" : "Não",
                      },
                      ...(item.kind === "rituais" && isSustained(item)
                        ? [{ value: "auto", label: "Sim (sustentada, 1 PE/turno)" }]
                        : []),
                      { value: "sim", label: "Sim, cobrando por turno" },
                    ]}
                  />
                  {item.sustained && (
                    <Field
                      label="PE por turno"
                      type="number"
                      value={item.upkeep}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          upkeep: Math.max(0, Math.min(20, Math.round(Number(v)) || 0)),
                        })
                      }
                    />
                  )}
                </div>
              )}
              {isUsableItem(item) &&
                (() => {
                  const costFields = (
                    <div className="editor-row three">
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
                  );
                  const costs = itemCosts(item);
                  return item.kind === "habilidades" || item.kind === "rituais" ? (
                    <div className="editor-block">
                      <span className="field-caption">Custo por uso</span>
                      {costFields}
                    </div>
                  ) : (
                    <EditorSection
                      title="Custo por uso"
                      summary={
                        costs.effort || costs.sanity || costs.life
                          ? formatCosts(costs)
                          : "sem custo"
                      }
                    >
                      {costFields}
                    </EditorSection>
                  );
                })()}
              {item.kind === "rituais" && (
                <EditorSection
                  title="Versões Discente e Verdadeira"
                  defaultOpen={item.discentCost > 0 || item.trueCost > 0}
                  summary={
                    [
                      item.discentCost ? `Discente +${item.discentCost} PE` : "",
                      item.trueCost ? `Verdadeiro +${item.trueCost} PE` : "",
                    ]
                      .filter(Boolean)
                      .join(" · ") || "nenhuma"
                  }
                >
                  <div className="grid grid-cols-[110px_1fr] gap-3">
                    <Field
                      label="Discente (+PE)"
                      type="number"
                      value={item.discentCost}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          discentCost: Math.max(0, Math.min(99, Math.round(Number(v)) || 0)),
                        })
                      }
                    />
                    <Field
                      label="O que muda na Discente"
                      value={item.discentText}
                      onChange={(discentText) => setItem({ ...item, discentText })}
                    />
                    <Field
                      label="Verdadeiro (+PE)"
                      type="number"
                      value={item.trueCost}
                      onChange={(v) =>
                        setItem({
                          ...item,
                          trueCost: Math.max(0, Math.min(99, Math.round(Number(v)) || 0)),
                        })
                      }
                    />
                    <Field
                      label="O que muda na Verdadeira"
                      value={item.trueText}
                      onChange={(trueText) => setItem({ ...item, trueText })}
                    />
                  </div>
                </EditorSection>
              )}
              <label className="field-label">
                Descrição
                <Textarea
                  aria-label="Descrição"
                  className="min-h-24"
                  value={item.description}
                  onChange={(e) => setItem({ ...item, description: e.target.value })}
                />
              </label>
              {(item.kind === "combate" || item.kind === "inventario") && (
                <EditorSection
                  title="Anexos e privacidade"
                  defaultOpen={item.itemType === "document"}
                  summary={
                    [
                      item.attachments.length
                        ? `${item.attachments.length} anexo${item.attachments.length > 1 ? "s" : ""}`
                        : "",
                      item.secret ? "secreto" : "",
                    ]
                      .filter(Boolean)
                      .join(" · ") || "nenhum"
                  }
                >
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
                    Secreto: os colegas não veem este item (o mestre vê)
                  </label>
                </EditorSection>
              )}
              <div className="editor-footer">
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
                    Remover
                  </Button>
                )}
                <Button disabled={!item.name.trim()} onClick={saveItem}>
                  <Check />
                  Salvar
                </Button>
              </div>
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
      <UseItemDialog
        item={useTarget}
        self={{ id: ch.id, name: ch.name }}
        targets={useTargets}
        onClose={() => setUseTarget(null)}
        onUse={(targetId) => useTarget && void doConsume(useTarget, targetId)}
      />
      <BookCatalogDialog
        open={bookOpen}
        onOpenChange={setBookOpen}
        title={
          tab === "habilidades"
            ? "Poderes (homebrew e livro)"
            : tab === "rituais"
              ? "Rituais do livro"
              : tab === "combate"
                ? "Armas (homebrew e livro)"
                : "Equipamento (homebrew e livro)"
        }
        description={
          tab === "habilidades"
            ? "Habilidades que o NEX libera (esmaecidas: ainda não alcançadas), trilhas, poderes de classe, paranormais e de origem. Clique no nome para ler tudo."
            : tab === "rituais"
              ? "Esmaecidos: círculos que seu NEX ainda não permite. O ritual entra com custo, versões e detalhes preenchidos; clique no nome para ler o resumo."
              : "O item entra com categoria, dano, crítico, espaços e o resto já preenchido. Modificações: edite o item depois (cada uma sobe a categoria em I)."
        }
        entries={
          !bookOpen
            ? []
            : tab === "habilidades"
              ? powerEntries(s, bookTrack)
              : tab === "rituais"
                ? ritualEntries(s)
                : tab === "combate" || tab === "inventario"
                  ? equipmentEntries(tab)
                  : []
        }
        owned={
          new Set(
            s.items.flatMap((entry) =>
              entry.source ? [entry.name, `${entry.name}|${entry.source}`] : [entry.name],
            ),
          )
        }
        onAdd={addFromBook}
        header={
          tab !== "habilidades" ? undefined : classCatalog(s.className) ? (
            <div className="grid grid-cols-[1fr_auto] items-end gap-2">
              <Choice
                label="Trilha"
                value={bookTrack}
                onChange={setBookTrack}
                options={[
                  { value: "", label: "Todas as trilhas" },
                  ...(classCatalog(s.className)?.tracks ?? []).map((entry) => ({
                    value: entry.name,
                    label: entry.status ? `${entry.name} (${entry.status})` : entry.name,
                  })),
                ]}
              />
              {bookTrack && bookTrack !== s.track && (
                <Button size="sm" onClick={() => patchSheet({ track: bookTrack })}>
                  Usar como minha trilha
                </Button>
              )}
            </div>
          ) : (
            <p className="editor-note">
              A classe {s.className} não está no livro básico: aparecem os poderes paranormais, de
              origem e das outras classes.
            </p>
          )
        }
      />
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
