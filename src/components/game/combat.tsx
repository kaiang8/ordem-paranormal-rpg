import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dices,
  Flag,
  LoaderCircle,
  Plus,
  Shield,
  Skull,
  Swords,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { updateCombat, type CombatAction } from "@/lib/game.functions";
import { appliedConditionsQuery, combatQuery, creaturesQuery } from "@/lib/game.queries";
import { rollDice } from "@/lib/dice";
import {
  attributeExpression,
  conditionDice,
  conditionModifiers,
  conditionTestBonus,
  effectiveAttribute,
  type AppliedCondition,
  type Character,
  type Combatant,
  type Creature,
  type RollBonus,
} from "@/lib/game";
import {
  ApplyConditionDialog,
  ConditionChips,
  useRemoveCondition,
  type ConditionTarget,
} from "./conditions";
import { CreatureLibraryDialog, CreatureStatBlock, CreatureThumb } from "./creatures";
import { AgentThumb } from "./sheet-parts";
import { useSignedUrls } from "./signed-urls";
import { useDiceRoll } from "./dice-overlay";
import { useSession } from "./session";

/** Atualiza o combate na hora para o mestre (a RLS só entrega as mudanças a ele). */
function useCombatRealtime(campaignId: string, combatId: string | null) {
  const qc = useQueryClient();
  useEffect(() => {
    const refresh = () => {
      void qc.invalidateQueries({ queryKey: ["combat", campaignId] });
      void qc.invalidateQueries({ queryKey: ["applied-conditions", campaignId] });
    };
    const suffix = Math.random().toString(36).slice(2);
    let channel = supabase
      .channel(`combat-${campaignId}-${suffix}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "combats", filter: `campaign_id=eq.${campaignId}` },
        refresh,
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "applied_conditions",
          filter: `campaign_id=eq.${campaignId}`,
        },
        refresh,
      );
    if (combatId)
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: "combatants", filter: `combat_id=eq.${combatId}` },
        refresh,
      );
    channel.subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [qc, campaignId, combatId]);
}

/** Rolagem de iniciativa de um agente, com as condições que ele tiver. */
function agentInitiative(character: Character, applied: AppliedCondition[]) {
  const s = character.sheet;
  const mods = conditionModifiers(applied);
  const skill = s.skills.find((entry) => entry.name === "Iniciativa");
  const bonus = (skill ? skill.training + skill.bonus : 0) + conditionTestBonus(mods, "Iniciativa");
  return attributeExpression(
    effectiveAttribute(s, "AGI") + conditionDice(mods, "AGI", "Iniciativa"),
    bonus,
  );
}

/** Painel de combate do mestre: ordem de iniciativa, rodadas, PV das criaturas e condições. */
export function CombatPanel({
  campaignId,
  characters,
  applied,
}: {
  campaignId: string;
  characters: Character[];
  applied: AppliedCondition[];
}) {
  const { data, isLoading } = useQuery(combatQuery(campaignId));
  const act = useServerFn(updateCombat);
  const qc = useQueryClient();
  const dice = useDiceRoll();
  const removeCondition = useRemoveCondition(campaignId);
  const [busy, setBusy] = useState(false);
  const [library, setLibrary] = useState(false);
  const [target, setTarget] = useState<ConditionTarget | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [deltas, setDeltas] = useState<Record<string, string>>({});
  const [initiatives, setInitiatives] = useState<Record<string, string>>({});
  const combat = data?.combat ?? null;
  const combatants = data?.combatants ?? [];
  useCombatRealtime(campaignId, combat?.id ?? null);
  const { data: creatures = [] } = useQuery({ ...creaturesQuery(), enabled: !!combat });
  const creatureImage = (creatureId: string | null) =>
    creatures.find((c) => c.id === creatureId)?.image ?? "";
  const thumbs = useSignedUrls([
    ...characters.map((c) => c.sheet.portrait),
    ...combatants.map((entry) => creatureImage(entry.creature_id)),
  ]);
  async function run(action: CombatAction, quiet = false) {
    setBusy(true);
    try {
      await act({ data: { campaign_id: campaignId, action } });
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["combat", campaignId] }),
        qc.invalidateQueries({ queryKey: ["applied-conditions", campaignId] }),
      ]);
    } catch (e) {
      if (!quiet)
        toast.error(e instanceof Error ? e.message : "Não foi possível atualizar o combate.");
    } finally {
      setBusy(false);
    }
  }
  function roll(label: string, expression: string, bonuses: RollBonus[] = [], threat = 20) {
    const handle = dice.begin(`${label} · só você vê`, expression, bonuses, { threat });
    void handle.finish(rollDice(expression));
  }
  function conditionsOf(entry: Combatant) {
    return applied.filter((a) =>
      entry.kind === "character"
        ? a.character_id === entry.character_id
        : a.combatant_id === entry.id,
    );
  }
  async function rollAll() {
    const values = combatants.map((entry) => {
      if (entry.kind === "character") {
        const character = characters.find((c) => c.id === entry.character_id);
        const expression = character ? agentInitiative(character, conditionsOf(entry)) : "1d20";
        return { id: entry.id, initiative: rollDice(expression).total };
      }
      const data = entry.data;
      const mods = conditionModifiers(conditionsOf(entry));
      const expression = data
        ? attributeExpression(
            data.attributes.AGI + conditionDice(mods, "AGI", "Iniciativa"),
            data.initiative + conditionTestBonus(mods, "Iniciativa"),
          )
        : "1d20";
      return { id: entry.id, initiative: rollDice(expression).total };
    });
    setInitiatives({});
    await run({ type: "initiative", values });
    toast.success("Iniciativa rolada para todos.");
  }
  async function addCreature(creature: Creature, count: number) {
    await run({ type: "addCreature", creature_id: creature.id, count });
    toast.success(
      count > 1 ? `${count}× ${creature.name} no combate.` : `${creature.name} no combate.`,
    );
  }
  const missing = characters.filter(
    (c) => !combatants.some((entry) => entry.character_id === c.id),
  );
  if (isLoading)
    return (
      <section className="combat-panel">
        <LoaderCircle className="animate-spin" />
      </section>
    );
  return (
    <section className="combat-panel" aria-label="Combate">
      <div className="combat-head">
        <div>
          <span className="eyebrow">COMBATE</span>
          <h2>{combat ? `Rodada ${combat.round}` : "Nenhum combate"}</h2>
        </div>
        <div className="combat-actions">
          <Button variant="outline" size="sm" onClick={() => setLibrary(true)}>
            <Skull /> Criaturas
          </Button>
          {combat ? (
            <>
              {missing.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    void run({ type: "addAgents", character_ids: missing.map((c) => c.id) })
                  }
                >
                  <UserPlus /> Agentes ({missing.length})
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                disabled={busy || combatants.length === 0}
                onClick={() => void rollAll()}
              >
                <Dices /> Rolar iniciativa
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      "Encerrar o combate? Condições por rodadas e das criaturas saem.",
                    )
                  )
                    void run({ type: "end" });
                }}
              >
                <Flag /> Encerrar
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              disabled={busy}
              onClick={async () => {
                await run({ type: "start" });
                if (characters.length)
                  await run({ type: "addAgents", character_ids: characters.map((c) => c.id) });
              }}
            >
              <Swords /> Iniciar combate
            </Button>
          )}
        </div>
      </div>
      {combat && (
        <>
          <div className="combat-turn-bar">
            <Button
              variant="outline"
              size="sm"
              disabled={busy || combatants.length === 0}
              onClick={() => void run({ type: "previous" })}
            >
              <ChevronLeft /> Voltar
            </Button>
            <span>
              Vez de <strong>{combatants[combat.turn_index]?.name ?? "—"}</strong>
            </span>
            <Button
              size="sm"
              disabled={busy || combatants.length === 0}
              onClick={() => void run({ type: "next" })}
            >
              Próximo turno <ChevronRight />
            </Button>
          </div>
          {combatants.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Adicione agentes e criaturas para montar a ordem de iniciativa.
            </p>
          ) : (
            <ol className="combat-list">
              {combatants.map((entry, index) => {
                const character =
                  entry.kind === "character"
                    ? characters.find((c) => c.id === entry.character_id)
                    : undefined;
                const life =
                  entry.kind === "character"
                    ? character
                      ? character.sheet.resources.life
                      : null
                    : { current: entry.life_current ?? 0, max: entry.life_max ?? 0 };
                const mods = conditionModifiers(conditionsOf(entry));
                const defense =
                  (entry.kind === "character"
                    ? (character?.sheet.defense ?? 0)
                    : (entry.data?.defense ?? 0)) + mods.defense;
                const typed = initiatives[entry.id];
                const down = life !== null && life.max > 0 && life.current <= 0;
                return (
                  <li
                    key={entry.id}
                    className={`combat-row ${entry.kind} ${index === combat.turn_index ? "current" : ""} ${down ? "down" : ""}`}
                  >
                    <div className="combat-row-main">
                      <Input
                        className="combat-initiative"
                        type="number"
                        aria-label={`Iniciativa de ${entry.name}`}
                        title="Iniciativa (Enter para reordenar)"
                        value={typed ?? String(entry.initiative)}
                        onChange={(e) =>
                          setInitiatives({ ...initiatives, [entry.id]: e.target.value })
                        }
                        onBlur={() => {
                          if (typed === undefined) return;
                          const value = Math.max(
                            -99,
                            Math.min(999, Math.round(Number(typed)) || 0),
                          );
                          setInitiatives((current) => {
                            const next = { ...current };
                            delete next[entry.id];
                            return next;
                          });
                          if (value !== entry.initiative)
                            void run({
                              type: "initiative",
                              values: [{ id: entry.id, initiative: value }],
                            });
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                        }}
                      />
                      {character ? (
                        <AgentThumb
                          character={character}
                          url={thumbs[character.sheet.portrait] ?? ""}
                        />
                      ) : (
                        <CreatureThumb
                          path={creatureImage(entry.creature_id)}
                          url={thumbs[creatureImage(entry.creature_id)] ?? ""}
                        />
                      )}
                      <div className="combat-name">
                        <strong>{entry.name}</strong>
                        <span>
                          {entry.kind === "character"
                            ? character?.sheet.player || "Agente"
                            : entry.data?.element || "Criatura"}
                          {" · "}
                          <Shield size={11} /> {defense}
                        </span>
                      </div>
                      {life && (
                        <div className="combat-life" title="Pontos de vida">
                          <progress value={Math.max(0, life.current)} max={Math.max(1, life.max)} />
                          <span>
                            {life.current}
                            <small>/{life.max}</small>
                          </span>
                        </div>
                      )}
                      {entry.kind === "creature" && (
                        <div className="combat-damage">
                          <Input
                            type="number"
                            min={0}
                            aria-label={`Valor para ${entry.name}`}
                            placeholder="0"
                            value={deltas[entry.id] ?? ""}
                            onChange={(e) => setDeltas({ ...deltas, [entry.id]: e.target.value })}
                          />
                          {(["Dano", "Cura"] as const).map((label) => (
                            <Button
                              key={label}
                              size="sm"
                              variant={label === "Dano" ? "outline" : "ghost"}
                              disabled={busy || !(Number(deltas[entry.id]) > 0)}
                              onClick={() => {
                                const amount = Math.round(Number(deltas[entry.id]));
                                setDeltas({ ...deltas, [entry.id]: "" });
                                void run({
                                  type: "life",
                                  combatant_id: entry.id,
                                  delta: label === "Dano" ? -amount : amount,
                                });
                              }}
                            >
                              {label}
                            </Button>
                          ))}
                        </div>
                      )}
                      <div className="combat-row-actions">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Aplicar condição"
                          aria-label={`Aplicar condição em ${entry.name}`}
                          onClick={() =>
                            setTarget(
                              entry.kind === "character" && entry.character_id
                                ? { name: entry.name, character_id: entry.character_id }
                                : { name: entry.name, combatant_id: entry.id },
                            )
                          }
                        >
                          <Plus size={14} />
                        </Button>
                        {entry.kind === "creature" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Ficha da criatura"
                            aria-label={`Ficha de ${entry.name}`}
                            onClick={() => setOpen(open === entry.id ? null : entry.id)}
                          >
                            <ChevronDown
                              className={open === entry.id ? "rotate-180" : ""}
                              size={14}
                            />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          title="Tirar do combate"
                          aria-label={`Tirar ${entry.name} do combate`}
                          onClick={() => void run({ type: "remove", combatant_id: entry.id })}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                    <ConditionChips
                      applied={conditionsOf(entry)}
                      round={combat.round}
                      onRemove={(a) => void removeCondition(a)}
                    />
                    {open === entry.id && entry.data && (
                      <CreatureStatBlock data={entry.data} name={entry.name} onRoll={roll} />
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
      <CreatureLibraryDialog
        open={library}
        onOpenChange={setLibrary}
        {...(combat ? { onAdd: addCreature } : {})}
      />
      <ApplyConditionDialog
        campaignId={campaignId}
        target={target}
        inCombat={!!combat}
        onClose={() => setTarget(null)}
      />
    </section>
  );
}

/** Para os jogadores: ordem de iniciativa e de quem é a vez (sem PV nem fichas das criaturas). */
export function CombatOrder({
  campaignId,
  characters,
}: {
  campaignId: string;
  characters: Character[];
}) {
  const { user } = useSession();
  const { data } = useQuery({ ...combatQuery(campaignId), refetchInterval: 4000 });
  const { data: applied = [] } = useQuery({
    ...appliedConditionsQuery(campaignId),
    refetchInterval: 6000,
    enabled: !!data?.combat,
  });
  const combat = data?.combat;
  const own = useSignedUrls(
    characters.filter((c) => c.owner_id === user?.id).map((c) => c.sheet.portrait),
  );
  if (!combat) return null;
  const combatants = data?.combatants ?? [];
  return (
    <section className="combat-order" aria-label="Combate em andamento">
      <div className="combat-head">
        <div>
          <span className="eyebrow">COMBATE EM ANDAMENTO</span>
          <h2>Rodada {combat.round}</h2>
        </div>
      </div>
      <ol className="combat-list compact">
        {combatants.map((entry, index) => {
          const mine =
            entry.kind === "character" &&
            characters.some((c) => c.id === entry.character_id && c.owner_id === user?.id);
          return (
            <li
              key={entry.id}
              className={`combat-row ${entry.kind} ${index === combat.turn_index ? "current" : ""} ${mine ? "mine" : ""}`}
            >
              <div className="combat-row-main">
                <span className="combat-initiative-value">{entry.initiative}</span>
                {(() => {
                  const agent = characters.find((c) => c.id === entry.character_id);
                  return agent ? (
                    <AgentThumb
                      character={agent}
                      url={agent.shared?.portrait || own[agent.sheet.portrait] || ""}
                    />
                  ) : (
                    <CreatureThumb path="" url="" />
                  );
                })()}
                <div className="combat-name">
                  <strong>{entry.name}</strong>
                  <span>
                    {index === combat.turn_index
                      ? mine
                        ? "Sua vez!"
                        : "Agindo agora"
                      : entry.kind === "creature"
                        ? "Ameaça"
                        : "Agente"}
                  </span>
                </div>
              </div>
              <ConditionChips
                applied={applied.filter((a) =>
                  entry.kind === "character"
                    ? a.character_id === entry.character_id
                    : a.combatant_id === entry.id,
                )}
                round={combat.round}
              />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
