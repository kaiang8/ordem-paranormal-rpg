import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Dices, Footprints, Gift, Plus, Shield, Sparkles } from "lucide-react";
import { CombatPanel } from "./combat";
import {
  ApplyConditionDialog,
  ConditionChips,
  ConditionLibraryDialog,
  useRemoveCondition,
  type ConditionTarget,
} from "./conditions";
import { GiveItemDialog } from "./give-item";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  appliedConditionsQuery,
  campaignQuery,
  itemUsesQuery,
  rollsQuery,
} from "@/lib/game.queries";
import { adjustCharacterResource, createMasterRoll } from "@/lib/game.functions";
import {
  attributeExpression,
  attributeNames,
  attributes,
  clampResource,
  effectiveAttribute,
  trainingLabel,
  skillRollBonuses,
  lifeState,
  sanityState,
  criticalTurns,
  conditionModifiers,
  conditionDice,
  conditionTestBonus,
  type AppliedCondition,
  type RollBonus,
  type Character,
  type Sheet,
} from "@/lib/game";
import { isCutout } from "@/lib/images";
import { EclipseMark } from "./eclipse-mark";
import { RollHistory } from "./sheet";
import { useGameRealtime } from "./realtime";
import { useSession } from "./session";
import { useSignedUrls } from "./signed-urls";
import { useDiceRoll } from "./dice-overlay";
type ResourceKey = keyof Sheet["resources"];
const resourceRows: { key: ResourceKey; label: string }[] = [
  { key: "life", label: "PV" },
  { key: "sanity", label: "SAN" },
  { key: "effort", label: "PE" },
];
type CampaignData = { characters: Character[] };
export function MasterTablePage({ id }: { id: string }) {
  const { data } = useSuspenseQuery(campaignQuery(id));
  const { data: rolls } = useSuspenseQuery(rollsQuery({ campaign_id: id }));
  const { data: uses } = useSuspenseQuery(itemUsesQuery({ campaign_id: id }));
  const { user } = useSession();
  useGameRealtime(id, user?.id ?? null);
  const { campaign, characters, isMaster } = data;
  const portraits = useSignedUrls(characters.map((c) => c.sheet.portrait));
  const [giving, setGiving] = useState(false);
  const [conditionsOpen, setConditionsOpen] = useState(false);
  const [target, setTarget] = useState<ConditionTarget | null>(null);
  const { data: applied = [] } = useQuery({
    ...appliedConditionsQuery(id),
    enabled: isMaster,
  });
  const removeCondition = useRemoveCondition(id);
  if (!isMaster)
    return (
      <main className="page-wrap">
        <p className="text-muted-foreground">Só o mestre da campanha tem acesso à mesa.</p>
        <Link to="/campanhas/$id" params={{ id }} className="text-primary text-sm">
          ← Voltar para a campanha
        </Link>
      </main>
    );
  return (
    <main className="page-wrap master-page">
      <Link to="/campanhas/$id" params={{ id }} className="text-muted-foreground text-sm">
        ← {campaign.name}
      </Link>
      <div className="page-heading mt-6">
        <div>
          <span className="eyebrow">MESA DO MESTRE</span>
          <h1>{campaign.name}</h1>
          <p>Ajuste recursos e role testes pelos agentes sem abrir cada ficha.</p>
        </div>
        <div className="master-header-actions">
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setGiving(true)} disabled={characters.length === 0}>
              <Gift /> Dar item
            </Button>
            <Button variant="outline" onClick={() => setConditionsOpen(true)}>
              <Sparkles /> Condições
            </Button>
          </div>
          <p className="master-audience">
            Rolagens nas fichas dos jogadores aparecem para todos, marcadas como do mestre. Nas suas
            próprias fichas elas ficam em segredo.
          </p>
        </div>
      </div>
      <GiveItemDialog
        campaignId={id}
        characters={characters}
        open={giving}
        onOpenChange={setGiving}
      />
      <ConditionLibraryDialog open={conditionsOpen} onOpenChange={setConditionsOpen} />
      <ApplyConditionDialog
        campaignId={id}
        target={target}
        inCombat={false}
        onClose={() => setTarget(null)}
      />
      <CombatPanel campaignId={id} characters={characters} applied={applied} />
      <div className="master-layout">
        <section className="master-agents" aria-label="Agentes da campanha">
          {characters.length === 0 ? (
            <div className="campaign-empty compact">
              <EclipseMark size={40} />
              <p>Nenhum agente vinculado ainda. Os jogadores vinculam pela própria ficha.</p>
            </div>
          ) : (
            characters.map((c) => (
              <AgentControl
                key={c.id}
                campaignId={id}
                character={c}
                portrait={portraits[c.sheet.portrait] ?? ""}
                applied={applied.filter((a) => a.character_id === c.id)}
                onApply={() => setTarget({ name: c.name, character_id: c.id })}
                onRemove={(a) => void removeCondition(a)}
              />
            ))
          )}
        </section>
        <aside className="master-activity">
          <div className="section-label">
            <h2>Atividade</h2>
            <span>ROLAGENS + USOS</span>
          </div>
          <RollHistory rolls={rolls} uses={uses} />
        </aside>
      </div>
    </main>
  );
}
export function AgentControl({
  campaignId,
  character,
  portrait,
  applied = [],
  onApply,
  onRemove,
}: {
  campaignId: string;
  character: Character;
  portrait: string;
  applied?: AppliedCondition[];
  onApply?: () => void;
  onRemove?: (entry: AppliedCondition) => void;
}) {
  const s = character.sheet;
  const mods = conditionModifiers(applied);
  const conditionBonus = (skillName?: string): RollBonus[] => {
    const value = conditionTestBonus(mods, skillName);
    return value ? [{ label: "Condições", value }] : [];
  };
  const qc = useQueryClient();
  const adjust = useServerFn(adjustCharacterResource);
  const roll = useServerFn(createMasterRoll);
  const dice = useDiceRoll();
  const [pending, setPending] = useState<Record<ResourceKey, number>>({
    life: 0,
    sanity: 0,
    effort: 0,
  });
  const queue = useRef(Promise.resolve());
  const [skill, setSkill] = useState("");
  const [rolling, setRolling] = useState(false);
  function change(key: ResourceKey, delta: number) {
    setPending((prev) => ({ ...prev, [key]: prev[key] + delta }));
    queue.current = queue.current.then(async () => {
      try {
        const saved = await adjust({ data: { id: character.id, key, delta } });
        qc.setQueryData(["campaign", campaignId], (old: CampaignData | undefined) =>
          old
            ? { ...old, characters: old.characters.map((c) => (c.id === saved.id ? saved : c)) }
            : old,
        );
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Não foi possível ajustar.");
      } finally {
        setPending((prev) => ({ ...prev, [key]: prev[key] - delta }));
      }
    });
  }
  async function doRoll(label: string, expression: string, bonuses: RollBonus[] = []) {
    setRolling(true);
    const handle = dice.begin(`${character.name} · ${label}`, expression, bonuses);
    try {
      const result = await roll({
        data: { character_id: character.id, label, expression },
      });
      void handle.finish(result.result);
      await qc.invalidateQueries({ queryKey: ["rolls"] });
    } catch (e) {
      handle.cancel();
      toast.error(e instanceof Error ? e.message : "Não foi possível rolar.");
    } finally {
      setRolling(false);
    }
  }
  const skills = [...s.skills].sort(
    (a, b) => b.training - a.training || a.name.localeCompare(b.name, "pt-BR"),
  );
  const chosen = s.skills.find((entry) => entry.name === skill) ?? skills[0];
  return (
    <article className="master-card">
      <header className="master-card-head">
        <div className={`master-portrait ${portrait && isCutout(s.portrait) ? "cutout" : ""}`}>
          {portrait ? <img src={portrait} alt="" /> : <EclipseMark size={34} />}
        </div>
        <div className="min-w-0 flex-1">
          <h3>{character.name}</h3>
          <span>
            {s.player || "Jogador"} · {s.className || "Sem classe"} · NEX {s.nex}%
          </span>
        </div>
        <div className="master-stats">
          <span title="Defesa">
            <Shield size={13} /> {s.defense + mods.defense}
          </span>
          <span title="Deslocamento">
            <Footprints size={13} /> {Math.max(0, s.movement + mods.movement)}m
          </span>
        </div>
      </header>
      <div className="master-conditions">
        <ConditionChips applied={applied} {...(onRemove ? { onRemove } : {})} />
        {onApply && (
          <Button variant="ghost" size="sm" onClick={onApply}>
            <Plus /> Condição
          </Button>
        )}
      </div>
      <div className="master-resources">
        {resourceRows.map(({ key, label }) => {
          const value = clampResource(
            s.resources[key].current + pending[key],
            s.resources[key].max,
          );
          const preview = { ...s.resources, [key]: { ...s.resources[key], current: value } };
          const state =
            key === "life"
              ? lifeState({ resources: preview })
              : key === "sanity"
                ? sanityState({ resources: preview })
                : null;
          const turns = key === "life" ? s.dying : s.maddening;
          return (
            <div key={key} className={`master-resource ${key}`}>
              <span className="master-resource-label">
                {label}
                {state && (
                  <em className={`state-tag ${state}`}>
                    {state}
                    {(state === "morrendo" || state === "enlouquecendo") &&
                      ` ${Math.min(turns, criticalTurns)}/${criticalTurns}`}
                  </em>
                )}
              </span>
              <progress value={value} max={Math.max(1, s.resources[key].max)} />
              <strong>
                {value}
                <small>/{s.resources[key].max}</small>
              </strong>
              <div className="master-resource-buttons">
                {[-5, -1, 1, 5].map((step) => (
                  <Button
                    key={step}
                    size="sm"
                    variant="outline"
                    aria-label={`${label} ${step > 0 ? "+" : ""}${step} em ${character.name}`}
                    onClick={() => change(key, step)}
                  >
                    {step > 0 ? `+${step}` : `−${-step}`}
                  </Button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="master-attributes" role="group" aria-label="Rolar atributo">
        {attributes.map((key) => (
          <button
            type="button"
            key={key}
            className={`master-attribute attr-${key}`}
            title={`Rolar ${attributeNames[key]}`}
            disabled={rolling}
            onClick={() => {
              const extra = conditionBonus();
              void doRoll(
                attributeNames[key],
                attributeExpression(
                  effectiveAttribute(s, key) + conditionDice(mods, key),
                  extra[0]?.value ?? 0,
                ),
                extra,
              );
            }}
          >
            <span>{key}</span>
            <strong>{effectiveAttribute(s, key) + conditionDice(mods, key)}</strong>
          </button>
        ))}
      </div>
      <div className="master-skill">
        <label className="sr-only" htmlFor={`skill-${character.id}`}>
          Perícia de {character.name}
        </label>
        <select
          id={`skill-${character.id}`}
          value={chosen?.name ?? ""}
          onChange={(event) => setSkill(event.target.value)}
        >
          {skills.map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name} · {entry.attribute} · {trainingLabel(entry.training)}
              {entry.bonus ? ` · bônus ${entry.bonus > 0 ? "+" : ""}${entry.bonus}` : ""}
            </option>
          ))}
        </select>
        <Button
          size="sm"
          disabled={rolling || !chosen}
          onClick={() =>
            chosen &&
            void doRoll(
              `${chosen.name} (${chosen.attribute})`,
              attributeExpression(
                effectiveAttribute(s, chosen.attribute) +
                  conditionDice(mods, chosen.attribute, chosen.name),
                chosen.training + chosen.bonus + conditionTestBonus(mods, chosen.name),
              ),
              [...skillRollBonuses(chosen), ...conditionBonus(chosen.name)],
            )
          }
        >
          <Dices /> Rolar
        </Button>
      </div>
      <Link to="/personagens/$id" params={{ id: character.id }} className="master-open">
        Abrir ficha completa <ArrowUpRight size={14} />
      </Link>
    </article>
  );
}
