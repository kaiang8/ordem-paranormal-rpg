import { useEffect, useRef, useState, Suspense } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  Download,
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
  Fingerprint,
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
  Calculator,
  TimerReset,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { characterQuery, campaignsQuery, rollsQuery } from "@/lib/game.queries";
import {
  saveCharacter,
  saveCharacterResources,
  deleteCharacter,
  createRoll,
} from "@/lib/game.functions";
import {
  attributes,
  attributeNames,
  attributeExpression,
  clampResource,
  exportCharacter,
  exampleCharacter,
  applyAutomaticResources,
  effectiveAttribute,
  classOptions,
  type Character,
  type Campaign,
  type Sheet,
  type Item,
  type GameRoll,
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
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [temporaryOpen, setTemporaryOpen] = useState(false);
  const { user } = useSession();
  const editable = example || user?.id === ch.owner_id;
  const master =
    !example &&
    !!user &&
    campaigns.some((campaign) => campaign.id === ch.campaign_id && campaign.owner_id === user.id);
  const resourceEditable = editable || master;
  const save = useServerFn(saveCharacter);
  const saveResources = useServerFn(saveCharacterResources);
  const remove = useServerFn(deleteCharacter);
  const roll = useServerFn(createRoll);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const baseline = useRef(JSON.stringify(initial));
  const latest = useRef(ch);
  latest.current = ch;
  const queue = useRef(Promise.resolve());
  const portraitInput = useRef<HTMLInputElement>(null);
  useGameRealtime(ch.campaign_id, user?.id ?? null);
  async function persist(value: Character) {
    if (example) return;
    setStatus("Salvando...");
    let failure: unknown = null;
    queue.current = queue.current.then(async () => {
      try {
        if (editable) {
          await save({
            data: {
              id: value.id,
              name: value.name,
              sheet: value.sheet,
              campaign_id: value.campaign_id,
            },
          });
          baseline.current = JSON.stringify(value);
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
  }, [ch.sheet.portrait]);
  function patchSheet(patch: Partial<Sheet>) {
    setCh((prev) => ({
      ...prev,
      sheet: applyAutomaticResources({ ...prev.sheet, ...patch }),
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
  async function doRoll(label: string, exp: string) {
    try {
      validateExpression(exp);
      setRolling(true);
      if (example) {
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
              result: rollDice(exp),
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
        await qc.invalidateQueries({ queryKey: ["rolls"] });
        toast.success(`${label}: ${result.result.total}`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível rolar.");
    } finally {
      setRolling(false);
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
  async function upload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !user) return;
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 5 * 1024 * 1024
      )
        throw new Error("Use JPG, PNG ou WebP de até 5 MB.");
      const path = `${user.id}/${crypto.randomUUID()}`;
      const { error } = await supabase.storage.from("portraits").upload(path, file);
      if (error) throw new Error("Não foi possível enviar o retrato.");
      patchSheet({ portrait: path });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no envio.");
    }
    event.target.value = "";
  }
  function newItem() {
    setItem({
      id: crypto.randomUUID(),
      name: "",
      kind: tab === "descricao" ? "combate" : tab,
      expression: "",
      description: "",
      critical: "",
      testAttribute: "AGI",
      testBonus: 0,
      cost: 0,
      quantity: 1,
      weight: 1,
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
    { id: "descricao", label: "Descrição", icon: BookOpen },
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
          <Button
            variant="ghost"
            size="icon"
            title="Exportar ficha"
            aria-label="Exportar ficha"
            onClick={download}
          >
            <Download />
          </Button>
        </div>
      </div>
      <section className="sheet-identity">
        <div className="portrait">
          <Fingerprint size={48} strokeWidth={1} />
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
            onChange={upload}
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
      <div className="sheet-layout">
        <aside className="attribute-panel">
          <div className="section-label">
            <h2>Atributos</h2>
            <Fingerprint size={16} />
          </div>
          <div className="attribute-wheel">
            <svg viewBox="0 0 300 270" aria-hidden="true">
              <path d="M150 36 L253 110 L213 232 L87 232 L47 110 Z M150 36 L213 232 L47 110 L253 110 L87 232 Z" />
              <circle cx="150" cy="145" r="58" />
              <circle cx="150" cy="145" r="66" strokeDasharray="2 7" />
            </svg>
            <span className="wheel-center">
              <Fingerprint size={46} strokeWidth={0.8} />
            </span>
            {attributes.map((key, index) => (
              <Button
                key={key}
                variant="ghost"
                className={`attribute-circle attribute-${index}`}
                title={`Rolar ${attributeNames[key]}`}
                disabled={rolling || !editable}
                onClick={() =>
                  void doRoll(attributeNames[key], attributeExpression(effectiveAttribute(s, key)))
                }
              >
                <strong>{effectiveAttribute(s, key)}</strong>
                <span>{key}</span>
                {s.temporaryAttributes[key] !== 0 && (
                  <small className="attribute-temporary">
                    {s.attributes[key]} {s.temporaryAttributes[key] > 0 ? "+" : ""}
                    {s.temporaryAttributes[key]}
                  </small>
                )}
              </Button>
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
            <div>
              <Shield size={17} />
              <span>Defesa</span>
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
                  <Button
                    variant="ghost"
                    size="icon"
                    title={`Diminuir ${label}`}
                    aria-label={`Diminuir ${label}`}
                    disabled={!resourceEditable}
                    onClick={() => resource(key, s.resources[key].current - 1)}
                  >
                    <Minus size={13} />
                  </Button>
                  <Input
                    aria-label={label}
                    type="number"
                    min={0}
                    max={s.resources[key].max}
                    value={s.resources[key].current}
                    disabled={!resourceEditable}
                    onChange={(e) => resource(key, Number(e.target.value))}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    title={`Aumentar ${label}`}
                    aria-label={`Aumentar ${label}`}
                    disabled={!resourceEditable}
                    onClick={() => resource(key, s.resources[key].current + 1)}
                  >
                    <Plus size={13} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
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
                    disabled={!editable || rolling}
                    onClick={() =>
                      void doRoll(
                        skill.name,
                        attributeExpression(
                          effectiveAttribute(s, skill.attribute),
                          skill.training + skill.bonus,
                        ),
                      )
                    }
                  >
                    <Dices size={13} />
                    <span>{skill.name}</span>
                  </Button>
                  <span className="skill-attribute">{skill.attribute}</span>
                  <Input
                    aria-label={`Treinamento ${skill.name}`}
                    type="number"
                    min={0}
                    max={99}
                    value={skill.training}
                    disabled={!editable}
                    onChange={(e) =>
                      patchSheet({
                        skills: s.skills.map((x) =>
                          x.name === skill.name
                            ? { ...x, training: Math.max(0, Math.min(99, Number(e.target.value))) }
                            : x,
                        ),
                      })
                    }
                  />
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
                        onClick={() => setExpanded(expanded === i.id ? null : i.id)}
                      >
                        <ChevronDown className={expanded === i.id ? "rotate-180" : ""} />
                      </Button>
                      <div>
                        <h3>{i.name}</h3>
                        <p>
                          {i.expression && (
                            <span>
                              Dano: <strong>{i.expression}</strong>
                            </span>
                          )}
                          {i.critical && <span>Crítico: {i.critical}</span>}
                          {tab === "rituais" && <span>Custo: {i.cost} PE</span>}
                          {tab === "inventario" && (
                            <span>
                              {i.quantity} un. · {i.weight} espaços
                            </span>
                          )}
                        </p>
                      </div>
                      {tab === "combate" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          title={`Teste de ataque ${i.name}`}
                          disabled={!editable || rolling}
                          onClick={() =>
                            void doRoll(
                              `Ataque: ${i.name}`,
                              attributeExpression(
                                effectiveAttribute(s, i.testAttribute),
                                i.testBonus,
                              ),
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
                          disabled={!editable || rolling}
                          onClick={() => void doRoll(i.name, i.expression)}
                        >
                          <Dices />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Editar ${i.name}`}
                        disabled={!editable}
                        onClick={() => setItem({ ...i })}
                      >
                        <Pencil size={13} />
                      </Button>
                    </div>
                    {expanded === i.id && (
                      <p className="item-description">
                        {i.description || "Sem informações adicionais."}
                      </p>
                    )}
                  </article>
                ))}
              {s.items.filter((i) => i.kind === tab).length === 0 && (
                <div className="empty-items">
                  <Fingerprint size={35} strokeWidth={0.7} />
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
              <Button
                disabled={rolling || !editable}
                onClick={() => void doRoll("Rolagem livre", expression)}
              >
                {rolling ? <LoaderCircle className="animate-spin" /> : <Dices />}Rolar
              </Button>
            </div>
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
            <div className="roll-history-title">
              <span>HISTÓRICO DE ROLAGENS</span>
              <span>{example ? "PRÉVIA" : "REGISTRO SEGURO"}</span>
            </div>
            {example ? (
              <RollHistory rolls={exampleRolls} />
            ) : (
              <Suspense
                fallback={<p className="text-muted-foreground text-sm">Carregando rolagens...</p>}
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
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Defesa"
              type="number"
              value={s.defense}
              onChange={(v) => patchSheet({ defense: Math.max(0, Math.min(999, Number(v))) })}
            />
            <Field
              label="Deslocamento (m)"
              type="number"
              value={s.movement}
              onChange={(v) => patchSheet({ movement: Math.max(0, Math.min(999, Number(v))) })}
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
          <DialogDescription>Defina as informações e os dados do seu conteúdo.</DialogDescription>
          {item && (
            <>
              <Field
                label="Nome"
                value={item.name}
                onChange={(name) => setItem({ ...item, name })}
              />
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
              {item.kind === "rituais" && (
                <Field
                  label="Custo em PE"
                  type="number"
                  value={item.cost}
                  onChange={(v) =>
                    setItem({ ...item, cost: Math.max(0, Math.min(999, Number(v))) })
                  }
                />
              )}{" "}
              {item.kind === "inventario" && (
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label="Quantidade"
                    type="number"
                    value={item.quantity}
                    onChange={(v) =>
                      setItem({ ...item, quantity: Math.max(0, Math.min(999, Number(v))) })
                    }
                  />
                  <Field
                    label="Espaços"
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
  const { data } = useSuspenseQuery(rollsQuery({ character_id: id }));
  return <RollHistory rolls={data} />;
}
export function RollHistory({ rolls }: { rolls: GameRoll[] }) {
  return (
    <div className="roll-history">
      {rolls.length === 0 ? (
        <div className="no-rolls">
          <Dices size={24} />
          <p>Nenhuma rolagem registrada.</p>
        </div>
      ) : (
        rolls.map((r) => (
          <article className="roll-record" key={r.id}>
            <span className="roll-total">{r.result.total}</span>
            <div>
              <h3>{r.label}</h3>
              <p>
                {r.character_name} · {r.expression}
              </p>
              <span className="roll-output">{r.result.output}</span>
            </div>
            <div className="roll-meta">
              {r.audience === "all" ? (
                <Users size={12} aria-label="Compartilhada" />
              ) : (
                <Lock size={12} aria-label="Privada" />
              )}
              <time>
                {new Date(r.created_at).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </time>
            </div>
          </article>
        ))
      )}
    </div>
  );
}
