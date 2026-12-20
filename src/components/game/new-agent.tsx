import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleUser,
  LoaderCircle,
  Lock,
  PenLine,
  Search,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "./fields";
import { EclipseMark } from "./eclipse-mark";
import { DescriptionPanel } from "./item-parts";
import { saveCharacter } from "@/lib/game.functions";
import {
  applyAutomaticRules,
  attributeNames,
  attributes,
  blankItem,
  classOptions,
  newSheet,
  type Attribute,
  type Sheet,
} from "@/lib/game";
import { classCatalog } from "@/lib/catalog/classes";
import { origins, type Origin } from "@/lib/catalog/origins";
import sealArt from "@/assets/attribute-seal.webp";
import combatenteArt from "@/assets/classes/combatente.webp";
import especialistaArt from "@/assets/classes/especialista.webp";
import ocultistaArt from "@/assets/classes/ocultista.webp";
import devotoArt from "@/assets/classes/devoto.webp";

const sealSlots = [
  { key: "AGI", left: 49.95, top: 17.15 },
  { key: "FOR", left: 17.83, top: 42.11 },
  { key: "INT", left: 82.14, top: 42.14 },
  { key: "PRE", left: 29.39, top: 77.66 },
  { key: "VIG", left: 70.59, top: 77.68 },
] as const;

const nexChoices = [...Array.from({ length: 19 }, (_, index) => (index + 1) * 5), 99];

/** Resumo curto de cada classe (nossas palavras) para o card com a imagem. */
const classCards: Record<
  (typeof classOptions)[number],
  { art: string; text: string; stats: string; skills: string }
> = {
  Combatente: {
    art: combatenteArt,
    text: "A linha de frente. Treinado com todo tipo de arma, aguenta o tranco e resolve na força, com técnicas de combate que crescem com o NEX.",
    stats: "PV 20+VIG · PE 2+PRE · SAN 12",
    skills: "Luta ou Pontaria, Fortitude ou Reflexos, mais 1 + Intelecto",
  },
  Especialista: {
    art: especialistaArt,
    text: "Esperteza acima da força bruta. Conhecimento técnico, lábia e improviso para resolver o que os outros não conseguem.",
    stats: "PV 16+VIG · PE 3+PRE · SAN 16",
    skills: "7 + Intelecto, à sua escolha",
  },
  Ocultista: {
    art: ocultistaArt,
    text: "Estuda o Outro Lado para usá-lo contra ele. Conjura rituais desde o começo, com mente resistente e corpo frágil.",
    stats: "PV 12+VIG · PE 4+PRE · SAN 20",
    skills: "Ocultismo e Vontade, mais 3 + Intelecto",
  },
  Devoto: {
    art: devotoArt,
    text: "Convicção forjada no encontro com o Paranormal. Fortalece os aliados com bênçãos e também conjura rituais de 1º círculo.",
    stats: "PV 14+VIG · PE 3+PRE · SAN 18",
    skills: "Vontade, mais 4 + Intelecto",
  },
};

/** Marcos de progressão que viram escolhas na ficha (não são poderes prontos). */
const markerNames = [
  "Aumento de Atributo",
  "Habilidade de Trilha",
  "Grau de Treinamento",
  "Versatilidade",
];
const isMarker = (name: string) => markerNames.includes(name) || name.startsWith("Poder de ");

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

type Draft = {
  nex: number;
  attributes: Record<Attribute, number>;
  origin: string;
  className: string;
  customClass: string;
  track: string;
  name: string;
  player: string;
  bio: Sheet["bio"];
  notes: string;
};

/** Pontos de atributo do NEX: 4 iniciais + 1 por aumento (NEX 20, 50, 80, 95). */
function attributeIncreases(nex: number) {
  return [20, 50, 80, 95].filter((value) => nex >= value).length;
}

/** Criação guiada: atributos (com NEX), origem, classe, trilha (se o NEX permitir) e toques finais. */
export function NewAgentWizard() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const save = useServerFn(saveCharacter);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Draft>({
    nex: 5,
    attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
    origin: "",
    className: "",
    customClass: "",
    track: "",
    name: "",
    player: "",
    bio: newSheet().bio,
    notes: "",
  });
  const patch = (next: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...next }));
  const catalog = classCatalog(draft.className);
  const hasTrackStep = draft.nex >= 10 && !!catalog;
  const steps = [
    { id: "atributos", label: "Atributos" },
    { id: "origem", label: "Origem" },
    { id: "classe", label: "Classe" },
    ...(hasTrackStep ? [{ id: "trilha", label: "Trilha" }] : []),
    { id: "final", label: "Toques finais" },
  ] as const;
  const current = steps[Math.min(step, steps.length - 1)]?.id ?? "atributos";
  const last = step >= steps.length - 1;

  async function finish() {
    if (!draft.name.trim()) {
      toast.error("Dê um nome ao agente.");
      return;
    }
    setBusy(true);
    try {
      const base = newSheet();
      const className =
        draft.className === "Personalizada"
          ? draft.customClass.trim() || "Classe personalizada"
          : draft.className || base.className;
      const standard = (classOptions as readonly string[]).includes(className);
      const origin = origins.find((entry) => entry.name === draft.origin) ?? null;
      const cls = classCatalog(className);
      const track = cls?.tracks.find((entry) => entry.name === draft.track);
      const items = [
        ...(origin
          ? [
              blankItem("habilidades", {
                name: origin.power,
                description: `Poder de origem (${origin.name}). ${origin.description}`,
                source: "origem",
                weight: 0,
              }),
            ]
          : []),
        ...(cls?.abilities ?? [])
          .filter((ability) => ability.nex <= draft.nex && !isMarker(ability.name))
          .map((ability) =>
            blankItem("habilidades", {
              name: ability.name,
              description: ability.description,
              source: "classe",
              weight: 0,
            }),
          ),
        ...(track?.abilities ?? [])
          .filter((ability) => ability.nex <= draft.nex)
          .map((ability) =>
            blankItem("habilidades", {
              name: ability.name,
              description: ability.description,
              source: "trilha",
              weight: 0,
            }),
          ),
      ];
      const sheet: Sheet = applyAutomaticRules({
        ...base,
        className,
        autoResources: standard,
        nex: draft.nex,
        attributes: draft.attributes,
        origin: origin?.name ?? "",
        track: track?.name ?? "",
        player: draft.player.trim(),
        bio: draft.bio,
        notes: draft.notes,
        skills: base.skills.map((skill) =>
          origin?.skills.includes(skill.name) ? { ...skill, training: 5 } : skill,
        ),
        items,
      });
      const ch = await save({ data: { name: draft.name.trim(), sheet, campaign_id: null } });
      await qc.invalidateQueries({ queryKey: ["characters"] });
      toast.success(`${ch.name} entrou para o arquivo.`);
      await navigate({ to: "/personagens/$id", params: { id: ch.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível criar o agente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page-wrap wizard">
      <div className="wizard-top">
        <Link to="/personagens" className="wizard-back">
          <ArrowLeft size={15} /> Agentes
        </Link>
        <span className="eyebrow">NOVO DOSSIÊ</span>
      </div>
      <ol className="wizard-steps" aria-label="Etapas">
        {steps.map((entry, index) => (
          <li key={entry.id} className={index === step ? "active" : index < step ? "done" : ""}>
            <button
              type="button"
              onClick={() => setStep(index)}
              aria-current={index === step ? "step" : undefined}
            >
              <span className="wizard-step-dot">
                {index < step ? <Check size={12} /> : index + 1}
              </span>
              {entry.label}
            </button>
          </li>
        ))}
      </ol>
      <section className="wizard-body">
        {current === "atributos" && <AttributesStep draft={draft} patch={patch} />}
        {current === "origem" && <OriginStep draft={draft} patch={patch} />}
        {current === "classe" && <ClassStep draft={draft} patch={patch} />}
        {current === "trilha" && <TrackStep draft={draft} patch={patch} />}
        {current === "final" && <FinalStep draft={draft} patch={patch} />}
      </section>
      <footer className="wizard-footer">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>
          <ArrowLeft />
          Voltar
        </Button>
        {last ? (
          <Button disabled={busy || !draft.name.trim()} onClick={() => void finish()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Check />}
            Finalizar
          </Button>
        ) : (
          <Button onClick={() => setStep((value) => value + 1)}>
            Próximo
            <ArrowRight />
          </Button>
        )}
      </footer>
    </main>
  );
}

type StepProps = { draft: Draft; patch: (next: Partial<Draft>) => void };

function AttributesStep({ draft, patch }: StepProps) {
  const increases = attributeIncreases(draft.nex);
  const values = draft.attributes;
  const zeros = attributes.filter((key) => values[key] === 0).length;
  // Reduzir um atributo a 0 já devolve o ponto (o total cai em 1).
  const spent = attributes.reduce((sum, key) => sum + values[key], 0) - 5;
  const remaining = 4 + increases - spent;
  const cap = Math.min(5, 3 + increases);
  const warnings = [
    remaining < 0
      ? `Você usou ${-remaining} ponto${remaining < -1 ? "s" : ""} a mais do que tem.`
      : "",
    zeros > 1 ? "Só um atributo pode ser reduzido a 0." : "",
    attributes.some((key) => values[key] > cap)
      ? `Acima do máximo (${cap}${increases ? ", contando os aumentos do NEX" : ""}).`
      : "",
  ].filter(Boolean);
  const set = (key: Attribute, value: number) =>
    patch({ attributes: { ...values, [key]: Math.max(0, Math.min(10, value)) } });
  return (
    <div className="wizard-split">
      <div className="wizard-copy">
        <h1>Atributos</h1>
        <p>
          Todos começam em 1 e você tem <strong>4 pontos</strong> para distribuir. Dá para reduzir
          um atributo a 0 e ganhar 1 ponto a mais. O máximo inicial é 3.
        </p>
        <label className="wizard-nex">
          <span>NEX inicial</span>
          <select value={draft.nex} onChange={(e) => patch({ nex: Number(e.target.value) })}>
            {nexChoices.map((nex) => (
              <option key={nex} value={nex}>
                {nex}%
              </option>
            ))}
          </select>
          {increases > 0 && (
            <small>
              +{increases} ponto{increases > 1 ? "s" : ""} de aumento de atributo pelo NEX
            </small>
          )}
        </label>
        <div className={`wizard-points ${remaining < 0 ? "over" : remaining === 0 ? "done" : ""}`}>
          <strong>{remaining}</strong>
          <span>{remaining === 1 || remaining === -1 ? "ponto restante" : "pontos restantes"}</span>
        </div>
        {warnings.map((text) => (
          <p key={text} className="wizard-warning">
            <TriangleAlert size={13} /> {text} Você pode seguir assim mesmo.
          </p>
        ))}
      </div>
      <div className="attribute-seal wizard-seal">
        <img src={sealArt} alt="" aria-hidden="true" className="attribute-seal-art" />
        <span className="attribute-seal-center">
          <EclipseMark size={44} />
        </span>
        {sealSlots.map(({ key, left, top }) => (
          <div
            key={key}
            className={`attribute-seal-slot wizard-slot attr-${key}`}
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            <strong>{values[key]}</strong>
            <span>{key}</span>
            <div className="wizard-slot-buttons">
              <button
                type="button"
                aria-label={`Diminuir ${attributeNames[key]}`}
                disabled={values[key] <= 0}
                onClick={() => set(key, values[key] - 1)}
              >
                −
              </button>
              <button
                type="button"
                aria-label={`Aumentar ${attributeNames[key]}`}
                onClick={() => set(key, values[key] + 1)}
              >
                +
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OriginStep({ draft, patch }: StepProps) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const term = plain(search.trim());
    return term
      ? origins.filter((origin) =>
          plain(`${origin.name} ${origin.skillsText} ${origin.power}`).includes(term),
        )
      : origins;
  }, [search]);
  return (
    <div className="wizard-narrow">
      <h1>Origem</h1>
      <p>
        O que o agente fazia antes de conhecer o Paranormal. A origem dá{" "}
        <strong>duas perícias treinadas</strong> e <strong>um poder</strong>, que entram sozinhos na
        ficha.
      </p>
      <div className="wizard-search">
        <Search size={16} />
        <Input
          aria-label="Buscar origem"
          placeholder="Buscar origem, perícia ou poder…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <ul className="origin-list">
        {list.map((origin: Origin) => {
          const chosen = draft.origin === origin.name;
          const expanded = open === origin.name;
          return (
            <li key={origin.name} className={chosen ? "chosen" : ""}>
              <button
                type="button"
                className="origin-head"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : origin.name)}
              >
                <ChevronDown size={16} className="origin-chevron" />
                <strong>{origin.name}</strong>
                <span>{origin.skillsText || "perícias a combinar com o mestre"}</span>
              </button>
              <Button
                size="sm"
                variant={chosen ? "default" : "outline"}
                onClick={() => patch({ origin: chosen ? "" : origin.name })}
              >
                {chosen ? (
                  <>
                    <Check /> Escolhida
                  </>
                ) : (
                  "Escolher"
                )}
              </Button>
              {expanded && (
                <div className="origin-body">
                  <p>
                    <strong>{origin.power}.</strong> {origin.description}
                  </p>
                </div>
              )}
            </li>
          );
        })}
        {list.length === 0 && <li className="origin-empty">Nenhuma origem encontrada.</li>}
      </ul>
    </div>
  );
}

function ClassStep({ draft, patch }: StepProps) {
  return (
    <div>
      <div className="wizard-narrow">
        <h1>Classe</h1>
        <p>Passe o cursor (ou toque) numa classe para ver um resumo. Os detalhes ficam na ficha.</p>
      </div>
      <div className="class-grid">
        {classOptions.map((name) => {
          const card = classCards[name];
          const chosen = draft.className === name;
          return (
            <button
              type="button"
              key={name}
              className={`class-card ${chosen ? "chosen" : ""}`}
              aria-pressed={chosen}
              onClick={() =>
                patch({ className: name, track: draft.className === name ? draft.track : "" })
              }
            >
              <img src={card.art} alt="" aria-hidden="true" />
              <span className="class-card-shade" />
              <span className="class-card-info">
                <strong>{name}</strong>
                <span className="class-card-more">
                  <span>{card.text}</span>
                  <small>{card.stats}</small>
                  <small>Perícias: {card.skills}</small>
                </span>
              </span>
              {chosen && (
                <span className="class-card-check">
                  <Check size={14} /> Escolhida
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="class-extra">
        <button
          type="button"
          className={draft.className === "Mundano" ? "chosen" : ""}
          aria-pressed={draft.className === "Mundano"}
          onClick={() => patch({ className: "Mundano", track: "" })}
        >
          <CircleUser size={20} />
          <span>
            <strong>Mundano</strong>
            <small>
              Uma pessoa comum, sem classe. PV, PE e SAN ficam para você ajustar na ficha.
            </small>
          </span>
        </button>
        <div className={`class-custom ${draft.className === "Personalizada" ? "chosen" : ""}`}>
          <button
            type="button"
            aria-pressed={draft.className === "Personalizada"}
            onClick={() => patch({ className: "Personalizada", track: "" })}
          >
            <PenLine size={20} />
            <span>
              <strong>Classe personalizada</strong>
              <small>Para regras da casa. Recursos e poderes você monta na ficha.</small>
            </span>
          </button>
          {draft.className === "Personalizada" && (
            <Field
              label="Nome da classe"
              value={draft.customClass}
              onChange={(customClass) => patch({ customClass })}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function TrackStep({ draft, patch }: StepProps) {
  const catalog = classCatalog(draft.className);
  const track = catalog?.tracks.find((entry) => entry.name === draft.track);
  if (!catalog) return null;
  const milestones = catalog.abilities.filter(
    (ability) => ability.nex <= draft.nex && isMarker(ability.name),
  );
  const count = (name: string) =>
    milestones.filter((ability) =>
      name === "Poder" ? ability.name.startsWith("Poder de ") : ability.name === name,
    ).length;
  const pending = [
    count("Poder")
      ? `${count("Poder")} poder${count("Poder") > 1 ? "es" : ""} de ${catalog.name.toLowerCase()}`
      : "",
    count("Aumento de Atributo")
      ? `${count("Aumento de Atributo")} aumento${count("Aumento de Atributo") > 1 ? "s" : ""} de atributo`
      : "",
    count("Grau de Treinamento") ? `${count("Grau de Treinamento")} grau de treinamento` : "",
    count("Versatilidade") ? "Versatilidade" : "",
  ].filter(Boolean);
  return (
    <div className="wizard-narrow wide">
      <h1>Trilha</h1>
      <p>
        Em NEX {draft.nex}% seu {catalog.name.toLowerCase()} já segue uma trilha. Os poderes acesos
        você recebe agora; os trancados chegam quando o NEX subir.
      </p>
      <div className="track-choices" role="radiogroup" aria-label="Trilhas">
        {catalog.tracks.map((entry) => (
          <button
            type="button"
            role="radio"
            aria-checked={draft.track === entry.name}
            key={entry.name}
            className={draft.track === entry.name ? "chosen" : ""}
            onClick={() => patch({ track: draft.track === entry.name ? "" : entry.name })}
          >
            <strong>{entry.name}</strong>
            {entry.status && <em>{entry.status}</em>}
          </button>
        ))}
      </div>
      {track ? (
        <div className="track-tree">
          {track.summary && <p className="track-tree-summary">{track.summary}</p>}
          <ol>
            {track.abilities.map((ability) => {
              const unlocked = ability.nex <= draft.nex;
              return (
                <li key={ability.name} className={unlocked ? "unlocked" : "locked"}>
                  <span className="track-node">
                    {unlocked ? <Check size={14} /> : <Lock size={13} />}
                  </span>
                  <div>
                    <span className="track-node-nex">
                      NEX {ability.nex}% {unlocked ? "· você recebe agora" : "· bloqueado"}
                    </span>
                    <strong>{ability.name}</strong>
                    <p>{ability.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <p className="track-tree-empty">
          Escolha uma trilha acima para ver a árvore de poderes, ou siga sem trilha por enquanto.
        </p>
      )}
      {pending.length > 0 && (
        <p className="wizard-note">
          Até NEX {draft.nex}% você também terá para escolher na ficha: {pending.join(" · ")}.
        </p>
      )}
    </div>
  );
}

function FinalStep({ draft, patch }: StepProps) {
  const className =
    draft.className === "Personalizada"
      ? draft.customClass || "Classe personalizada"
      : draft.className || "Sem classe";
  return (
    <div className="wizard-narrow">
      <h1>Toques finais</h1>
      <p>
        Nome, jogador e a história do agente. Tudo aqui pode ser mudado depois na aba Descrição.
      </p>
      <div className="wizard-summary">
        <span>
          NEX <strong>{draft.nex}%</strong>
        </span>
        <span>
          {attributes.map((key) => (
            <b key={key}>
              {key} {draft.attributes[key]}
            </b>
          ))}
        </span>
        <span>{draft.origin || "Sem origem"}</span>
        <span>{className}</span>
        {draft.track && <span>{draft.track}</span>}
      </div>
      <div className="editor-row two">
        <Field label="Nome do agente" value={draft.name} onChange={(name) => patch({ name })} />
        <Field label="Jogador" value={draft.player} onChange={(player) => patch({ player })} />
      </div>
      <DescriptionPanel
        sheet={{ bio: draft.bio, notes: draft.notes }}
        editable
        onPatch={(next) =>
          patch({
            ...(next.bio ? { bio: next.bio } : {}),
            ...(next.notes !== undefined ? { notes: next.notes } : {}),
          })
        }
      />
      <p className="wizard-note">O retrato você coloca na ficha, clicando na foto.</p>
    </div>
  );
}
