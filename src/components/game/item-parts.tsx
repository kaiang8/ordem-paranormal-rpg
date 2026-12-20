import { useMemo, useState } from "react";
import { ChevronDown, Plus, Search, Sparkles, Trash2, Wrench, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Choice, Field } from "./fields";
import {
  attackSkillName,
  attributeNames,
  attributes,
  categoryLabels,
  criticalText,
  damageTypes,
  effectiveItem,
  gripLabels,
  grips,
  modEffectsSchema,
  proficiencies,
  proficiencyLabels,
  rangeOptions,
  weaponTypeDefaults,
  weaponTypeLabels,
  weaponTypes,
  agentProficiencies,
  classProficiencies,
  type Item,
  type ModEffects,
  type Sheet,
} from "@/lib/game";
import {
  describeEffects,
  modificationCatalog,
  modTargetsFor,
  toModification,
} from "@/lib/catalog/modifications";

/** Bloco recolhível do editor: título, um resumo curto do que tem dentro e o conteúdo. */
export function EditorSection({
  title,
  summary,
  defaultOpen = false,
  children,
}: {
  title: string;
  summary?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="editor-section" open={defaultOpen}>
      <summary>
        <span className="editor-section-title">{title}</span>
        {summary && <span className="editor-section-summary">{summary}</span>}
        <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <div className="editor-section-body">{children}</div>
    </details>
  );
}

const withCurrent = (list: readonly string[], current: string) =>
  current && !list.includes(current) ? [...list, current] : [...list];

/** Campos de arma: classificação, dano (com o secundário), crítico e ajustes de ataque. */
export function WeaponFields({
  item,
  setItem,
  skills,
  lacksProficiency,
}: {
  item: Item;
  setItem: (item: Item) => void;
  skills: Sheet["skills"];
  lacksProficiency: boolean;
}) {
  const [secondaryOpen, setSecondaryOpen] = useState(false);
  const showSecondary = secondaryOpen || !!item.secondaryDamage;
  const typeOptions = [
    { value: "", label: "—" },
    ...withCurrent(damageTypes, item.damageType).map((value) => ({ value, label: value })),
  ];
  const skill = attackSkillName(item);
  const strength =
    item.strengthDamage === "sim" ? "soma Força" : item.strengthDamage === "nao" ? "sem Força" : "";
  return (
    <div className="weapon-fields">
      <div className="editor-row three">
        <Choice
          label="Tipo"
          value={item.weaponType}
          onChange={(value) => {
            const weaponType = weaponTypes.find((type) => type === value) ?? "";
            setItem({
              ...item,
              weaponType,
              ...(weaponType ? weaponTypeDefaults(weaponType) : {}),
              ...(weaponType === "corpo" && !item.range ? { range: "Corpo a corpo" } : {}),
            });
          }}
          options={[
            { value: "", label: "—" },
            ...weaponTypes.map((value) => ({ value, label: weaponTypeLabels[value] })),
          ]}
        />
        <Choice
          label="Proficiência"
          value={item.proficiency}
          onChange={(value) =>
            setItem({ ...item, proficiency: proficiencies.find((p) => p === value) ?? "" })
          }
          options={[
            { value: "", label: "—" },
            ...proficiencies.map((value) => ({ value, label: proficiencyLabels[value] })),
          ]}
        />
        <Choice
          label="Empunhadura"
          value={item.grip}
          onChange={(value) => setItem({ ...item, grip: grips.find((g) => g === value) ?? "" })}
          options={[
            { value: "", label: "—" },
            ...grips.map((value) => ({ value, label: gripLabels[value] })),
          ]}
        />
      </div>
      {lacksProficiency && (
        <p className="editor-warning">
          Seu agente não tem proficiência em {proficiencyLabels[item.proficiency || "simples"]}: o
          ataque perde 2 dados (–OO).
        </p>
      )}
      <div className="editor-row three">
        <Field
          label="Dano"
          value={item.expression}
          onChange={(expression) => setItem({ ...item, expression })}
        />
        <Choice
          label="Tipo de dano"
          value={item.damageType}
          onChange={(damageType) => setItem({ ...item, damageType })}
          options={typeOptions}
        />
        <Choice
          label="Alcance"
          value={item.range}
          onChange={(range) => setItem({ ...item, range })}
          options={[
            { value: "", label: "—" },
            ...withCurrent(rangeOptions, item.range).map((value) => ({ value, label: value })),
          ]}
        />
      </div>
      {showSecondary ? (
        <div className="secondary-damage">
          <div className="editor-row three">
            <Field
              label="Dano secundário"
              value={item.secondaryDamage}
              onChange={(secondaryDamage) => setItem({ ...item, secondaryDamage })}
            />
            <Choice
              label="Tipo"
              value={item.secondaryType}
              onChange={(secondaryType) => setItem({ ...item, secondaryType })}
              options={[
                { value: "", label: "—" },
                ...withCurrent(damageTypes, item.secondaryType).map((value) => ({
                  value,
                  label: value,
                })),
              ]}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="secondary-remove"
              onClick={() => {
                setSecondaryOpen(false);
                setItem({
                  ...item,
                  secondaryDamage: "",
                  secondaryType: "",
                  secondaryCritical: false,
                });
              }}
            >
              <X />
              Tirar
            </Button>
          </div>
          <label className="check-row small">
            <input
              type="checkbox"
              checked={item.secondaryCritical}
              onChange={(e) => setItem({ ...item, secondaryCritical: e.target.checked })}
            />
            Também multiplica no crítico (pelo livro, dados extras não multiplicam)
          </label>
        </div>
      ) : (
        <button type="button" className="add-inline" onClick={() => setSecondaryOpen(true)}>
          <Plus size={13} /> Dano secundário (ex.: 1d8 de Conhecimento)
        </button>
      )}
      <div className="editor-row three">
        <Field
          label="Margem de ameaça"
          type="number"
          value={item.threat}
          onChange={(v) =>
            setItem({ ...item, threat: Math.max(2, Math.min(20, Math.round(Number(v)) || 20)) })
          }
        />
        <Field
          label="Multiplicador"
          type="number"
          value={item.multiplier}
          onChange={(v) =>
            setItem({ ...item, multiplier: Math.max(2, Math.min(10, Math.round(Number(v)) || 2)) })
          }
        />
        <div className="crit-hint" aria-live="polite">
          <small>Crítico</small>
          <strong>{criticalText(item)}</strong>
        </div>
      </div>
      <EditorSection
        title="Ajustes de ataque"
        summary={[
          skill ? `${skill} (${item.testAttribute})` : `Sem perícia (${item.testAttribute})`,
          item.testBonus ? `${item.testBonus > 0 ? "+" : ""}${item.testBonus}` : "",
          strength,
        ]
          .filter(Boolean)
          .join(" · ")}
      >
        <div className="editor-row three">
          <Choice
            label="Atributo"
            value={item.testAttribute}
            onChange={(v) => {
              const a = attributes.find((x) => x === v);
              if (a) setItem({ ...item, testAttribute: a });
            }}
            options={attributes.map((a) => ({ value: a, label: attributeNames[a] }))}
          />
          <Choice
            label="Perícia"
            value={item.attackSkill}
            onChange={(attackSkill) => setItem({ ...item, attackSkill })}
            options={[
              { value: "auto", label: "Automática" },
              { value: "", label: "Nenhuma" },
              ...skills.map((entry) => ({ value: entry.name, label: entry.name })),
            ]}
          />
          <Field
            label="Bônus no ataque"
            type="number"
            value={item.testBonus}
            onChange={(v) =>
              setItem({
                ...item,
                testBonus: Math.max(-99, Math.min(99, Math.round(Number(v)) || 0)),
              })
            }
          />
        </div>
        <Choice
          label="Somar Força no dano"
          value={item.strengthDamage}
          onChange={(v) =>
            setItem({
              ...item,
              strengthDamage: v === "sim" ? "sim" : v === "nao" ? "nao" : "auto",
            })
          }
          options={[
            { value: "auto", label: "Automático (só corpo a corpo)" },
            { value: "sim", label: "Sim (ex.: arma de arremesso)" },
            { value: "nao", label: "Não" },
          ]}
        />
      </EditorSection>
    </div>
  );
}

const emptyEffects = (): ModEffects => modEffectsSchema.parse({});
const effectFields: { key: keyof ModEffects; label: string }[] = [
  { key: "attack", label: "Ataque (+)" },
  { key: "attackDice", label: "Dados no ataque" },
  { key: "damageDice", label: "Dados de dano" },
  { key: "damage", label: "Dano fixo" },
  { key: "threat", label: "Margem de ameaça" },
  { key: "multiplier", label: "Multiplicador" },
  { key: "defense", label: "Defesa" },
  { key: "slots", label: "Espaços" },
];

/** Melhorias do item: cards com o texto e o que mudam; adicionar do homebrew ou criar uma. */
export function ModificationsPanel({
  item,
  setItem,
  section,
}: {
  item: Item;
  setItem: (item: Item) => void;
  section: string;
}) {
  const [picking, setPicking] = useState(false);
  const [search, setSearch] = useState("");
  const [custom, setCustom] = useState<{
    name: string;
    description: string;
    effects: ModEffects;
  } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const targets = modTargetsFor(item, section);
  const options = useMemo(() => {
    const term = search
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const plain = (text: string) =>
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    // Quem bate no nome vem antes de quem só cita a palavra no texto.
    return modificationCatalog
      .filter((entry) => {
        if (!entry.targets.some((target) => targets.includes(target))) return false;
        if (!term) return true;
        return plain(`${entry.name} ${entry.description}`).includes(term);
      })
      .sort(
        (a, b) =>
          Number(!!term && !plain(a.name).includes(term)) -
          Number(!!term && !plain(b.name).includes(term)),
      );
  }, [search, targets]);
  const full = item.modifications.length >= 12;
  const changed = effectiveItem(item);
  const summary = [
    changed.expression !== item.expression ? `Dano ${changed.expression}` : "",
    changed.testBonus !== item.testBonus
      ? `Ataque ${changed.testBonus > 0 ? "+" : ""}${changed.testBonus}`
      : "",
    changed.threat !== item.threat || changed.multiplier !== item.multiplier
      ? `Crítico ${criticalText(changed)}`
      : "",
    changed.defenseBonus !== item.defenseBonus ? `Defesa +${changed.defenseBonus}` : "",
    changed.range !== item.range ? changed.range : "",
    changed.grip !== item.grip && changed.grip ? gripLabels[changed.grip] : "",
    changed.weight !== item.weight
      ? `${changed.weight} espaço${changed.weight === 1 ? "" : "s"}`
      : "",
    changed.category !== item.category ? `Categoria ${categoryLabels[changed.category]}` : "",
  ].filter(Boolean);
  const count = (name: string) => item.modifications.filter((mod) => mod.name === name).length;
  return (
    <section className="mods-panel" aria-label="Melhorias">
      <header>
        <span>
          <Wrench size={14} aria-hidden="true" />
          Melhorias
          {item.modifications.length > 0 && <small>{item.modifications.length}</small>}
        </span>
        {!picking && !custom && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={full}
            onClick={() => setPicking(true)}
          >
            <Plus />
            Adicionar
          </Button>
        )}
      </header>
      {item.modifications.length === 0 && !picking && !custom && (
        <p className="mods-empty">Nenhuma. Cada melhoria sobe a categoria do item em I.</p>
      )}
      {item.modifications.length > 0 && (
        <ul className="mods-list">
          {item.modifications.map((mod) => {
            const effects = describeEffects(mod.effects);
            const open = expanded === mod.id;
            return (
              <li key={mod.id}>
                <button
                  type="button"
                  className="mod-main"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : mod.id)}
                >
                  <strong>{mod.name}</strong>
                  {effects ? (
                    <span className="mod-effects">{effects}</span>
                  ) : (
                    <span className="mod-effects muted">efeito no texto</span>
                  )}
                  {mod.description && (
                    <span className={`mod-text ${open ? "open" : ""}`}>{mod.description}</span>
                  )}
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title={`Remover ${mod.name}`}
                  aria-label={`Remover ${mod.name}`}
                  onClick={() =>
                    setItem({
                      ...item,
                      modifications: item.modifications.filter((entry) => entry.id !== mod.id),
                    })
                  }
                >
                  <Trash2 size={14} />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {summary.length > 0 && (
        <p className="mods-result">
          <Sparkles size={12} aria-hidden="true" /> Com as melhorias: {summary.join(" · ")}
        </p>
      )}
      {picking && (
        <div className="mods-picker">
          <div className="mods-search">
            <Search size={14} aria-hidden="true" />
            <Input
              autoFocus
              aria-label="Buscar melhoria"
              placeholder="Buscar melhoria…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Fechar lista de melhorias"
              onClick={() => {
                setPicking(false);
                setSearch("");
              }}
            >
              <X />
            </Button>
          </div>
          <ul>
            {options.map((entry) => {
              const used = count(entry.name);
              const limit = entry.max ?? 1;
              const effects = describeEffects(entry.effects);
              return (
                <li key={entry.key}>
                  <div>
                    <strong>{entry.name}</strong>
                    {effects && <span className="mod-effects">{effects}</span>}
                    <p>{entry.description}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={used ? "ghost" : "outline"}
                    disabled={used >= limit || full}
                    onClick={() => {
                      setItem({
                        ...item,
                        modifications: [...item.modifications, toModification(entry)],
                      });
                      setPicking(false);
                      setSearch("");
                    }}
                  >
                    {used >= limit ? "Já tem" : "Pôr"}
                  </Button>
                </li>
              );
            })}
            {options.length === 0 && <li className="mods-empty">Nada encontrado.</li>}
          </ul>
          <button
            type="button"
            className="add-inline"
            onClick={() => {
              setPicking(false);
              setCustom({ name: search.trim(), description: "", effects: emptyEffects() });
              setSearch("");
            }}
          >
            <Plus size={13} /> Criar melhoria personalizada
          </button>
        </div>
      )}
      {custom && (
        <div className="mods-custom">
          <Field
            label="Nome da melhoria"
            value={custom.name}
            onChange={(name) => setCustom({ ...custom, name })}
          />
          <label className="field-label">
            O que ela faz
            <Textarea
              aria-label="O que a melhoria faz"
              className="min-h-16"
              value={custom.description}
              onChange={(e) => setCustom({ ...custom, description: e.target.value })}
            />
          </label>
          <EditorSection
            title="Efeitos automáticos (opcional)"
            summary={describeEffects(custom.effects)}
          >
            <div className="mods-effects-grid">
              {effectFields.map(({ key, label }) => (
                <Field
                  key={key}
                  label={label}
                  type="number"
                  value={custom.effects[key]}
                  onChange={(v) =>
                    setCustom({
                      ...custom,
                      effects: { ...custom.effects, [key]: Math.round(Number(v)) || 0 },
                    })
                  }
                />
              ))}
            </div>
          </EditorSection>
          <div className="mods-custom-actions">
            <Button type="button" variant="ghost" size="sm" onClick={() => setCustom(null)}>
              Cancelar
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!custom.name.trim()}
              onClick={() => {
                const parsed = modEffectsSchema.safeParse(custom.effects);
                setItem({
                  ...item,
                  modifications: [
                    ...item.modifications,
                    {
                      id: crypto.randomUUID(),
                      name: custom.name.trim().slice(0, 80),
                      description: custom.description.slice(0, 2000),
                      effects: parsed.success ? parsed.data : emptyEffects(),
                    },
                  ],
                });
                setCustom(null);
              }}
            >
              Pôr melhoria
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

const bioSections = [
  { key: "appearance", label: "Aparência", hint: "Nome, gênero, idade, descrição física…" },
  { key: "personality", label: "Personalidade", hint: "Traços marcantes, opiniões, ideais…" },
  {
    key: "history",
    label: "Histórico",
    hint: "Infância, família, primeiro contato com o Paranormal, eventos marcantes…",
  },
  { key: "objective", label: "Objetivo", hint: "Por que entrou na Ordem? O que busca?" },
  { key: "allies", label: "Aliados e contatos", hint: "Pessoas de confiança, contatos úteis…" },
  { key: "fears", label: "Medos e traumas", hint: "O que assombra o agente…" },
] as const;
type BioKey = (typeof bioSections)[number]["key"];

/**
 * Aba Descrição: as seções com texto aparecem abertas; as vazias ficam como atalhos
 * ("+ Aparência") para não encher a tela. Anotações ficam sempre à mão.
 */
export function DescriptionPanel({
  sheet,
  editable,
  onPatch,
}: {
  sheet: Pick<Sheet, "bio" | "notes">;
  editable: boolean;
  onPatch: (patch: Partial<Pick<Sheet, "bio" | "notes">>) => void;
}) {
  const [opened, setOpened] = useState<BioKey[]>([]);
  const visible = bioSections.filter(
    (section) => sheet.bio[section.key] || opened.includes(section.key),
  );
  const hidden = bioSections.filter((section) => !visible.includes(section));
  return (
    <div className="description-panel">
      {visible.map((section) => (
        <label className="bio-card" key={section.key}>
          <span>{section.label}</span>
          <Textarea
            aria-label={section.label}
            placeholder={section.hint}
            autoFocus={opened.at(-1) === section.key && !sheet.bio[section.key]}
            className="min-h-24"
            value={sheet.bio[section.key]}
            disabled={!editable}
            onChange={(e) => onPatch({ bio: { ...sheet.bio, [section.key]: e.target.value } })}
          />
        </label>
      ))}
      {editable && hidden.length > 0 && (
        <div className="bio-add" role="group" aria-label="Adicionar seção">
          {hidden.map((section) => (
            <button
              type="button"
              key={section.key}
              onClick={() => setOpened((list) => [...list, section.key])}
            >
              <Plus size={12} /> {section.label}
            </button>
          ))}
        </div>
      )}
      <label className="bio-card notes">
        <span>Anotações</span>
        <Textarea
          aria-label="Anotações"
          placeholder="Pistas, nomes, lembretes da sessão…"
          className="min-h-40"
          value={sheet.notes}
          disabled={!editable}
          onChange={(e) => onPatch({ notes: e.target.value })}
        />
      </label>
    </div>
  );
}

const proficiencyChoices = [
  { value: "simples", label: "Armas simples" },
  { value: "taticas", label: "Armas táticas" },
  { value: "pesadas", label: "Armas pesadas" },
  { value: "leves", label: "Proteções leves" },
  { value: "pesadasProtecao", label: "Proteções pesadas" },
] as const;
type ProficiencyValue = (typeof proficiencyChoices)[number]["value"];

/** Proficiências do agente: as da classe por padrão; mudar uma vira lista própria. */
export function ProficiencyEditor({
  sheet,
  onPatch,
}: {
  sheet: Pick<Sheet, "proficiencyList" | "className">;
  onPatch: (patch: Partial<Pick<Sheet, "proficiencyList">>) => void;
}) {
  const current = agentProficiencies(sheet);
  const fromClass = sheet.proficiencyList === null;
  const label = proficiencyChoices
    .filter((choice) => current.includes(choice.value))
    .map((choice) => choice.label)
    .join(", ");
  return (
    <EditorSection
      title="Proficiências"
      summary={`${label || "nenhuma"}${fromClass ? " (da classe)" : ""}`}
    >
      <div className="filter-chips" role="group" aria-label="Proficiências">
        {proficiencyChoices.map((choice) => {
          const on = current.includes(choice.value);
          return (
            <button
              type="button"
              key={choice.value}
              aria-pressed={on}
              className={on ? "active" : ""}
              onClick={() => {
                const next = on
                  ? current.filter((value) => value !== choice.value)
                  : [...current, choice.value];
                onPatch({
                  proficiencyList: proficiencyChoices
                    .map((entry) => entry.value)
                    .filter((value): value is ProficiencyValue => next.includes(value)),
                });
              }}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
      <p className="editor-note">
        Poderes que dão proficiência (ex.: armas pesadas) entram aqui. Sem proficiência, o ataque
        perde 2 dados.
        {!fromClass && classProficiencies[sheet.className] && (
          <>
            {" "}
            <button
              type="button"
              className="link-button"
              onClick={() => onPatch({ proficiencyList: null })}
            >
              Voltar às da classe
            </button>
          </>
        )}
      </p>
    </EditorSection>
  );
}
