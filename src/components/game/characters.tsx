import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Plus,
  ArrowUpRight,
  Upload,
  Search,
  Shield,
  ChevronRight,
  FolderOpen,
  LoaderCircle,
  Footprints,
} from "lucide-react";
import { EclipseMark } from "./eclipse-mark";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { charactersQuery } from "@/lib/game.queries";
import {
  newSheet,
  exampleCharacter,
  decodeExport,
  applyAutomaticRules,
  classOptions,
  type Character,
} from "@/lib/game";
import { saveCharacter } from "@/lib/game.functions";
import { supabase } from "@/integrations/supabase/client";
import { isCutout } from "@/lib/images";
import scenery from "@/assets/observatory.asset.json";
import { Field, Choice } from "./fields";
import { useSession } from "./session";
import { useGameRealtime } from "./realtime";
export function CharactersPage({ preview = false }: { preview?: boolean }) {
  return preview ? <CharacterList characters={[]} preview /> : <RealCharacters />;
}
function RealCharacters() {
  const { data } = useSuspenseQuery(charactersQuery());
  return <CharacterList characters={data} />;
}
function CharacterList({
  characters,
  preview = false,
}: {
  characters: Character[];
  preview?: boolean;
}) {
  const { user } = useSession();
  useGameRealtime(null, user?.id ?? null);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [name, setName] = useState("");
  const [className, setClassName] = useState("Especialista");
  const [busy, setBusy] = useState(false);
  const [imported, setImported] = useState<ReturnType<typeof decodeExport> | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const save = useServerFn(saveCharacter);
  const qc = useQueryClient();
  function create() {
    if (preview) {
      void navigate({ to: "/auth" });
      return;
    }
    setModal(true);
  }
  async function submit() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const ch = await save({
        data: {
          name: name.trim(),
          sheet: applyAutomaticRules(imported?.sheet ?? { ...newSheet(), className }),
          campaign_id: null,
        },
      });
      await qc.invalidateQueries({ queryKey: ["characters"] });
      setModal(false);
      await navigate({ to: "/personagens/$id", params: { id: ch.id } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  async function loadFile(event: React.ChangeEvent<HTMLInputElement>) {
    const f = event.target.files?.[0];
    if (!f) return;
    try {
      if (f.size > 2000000) throw new Error("Arquivo muito grande.");
      const parsed = decodeExport(JSON.parse(await f.text()));
      setImported(parsed);
      setName(parsed.name);
      setModal(true);
    } catch {
      toast.error("Formato não reconhecido. Use uma ficha exportada pelo Eclipse.");
    }
    event.target.value = "";
  }
  const filtered = characters.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <main className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span className="status-dot" /> ARQUIVO DE AGENTES
          </div>
          <h1>
            Seus personagens<span className="heading-dot">.</span>
          </h1>
          <p>Cada história deixa uma marca. A sua começa aqui.</p>
        </div>
        <div className="page-heading-actions">
          <Button
            size="lg"
            variant="outline"
            onClick={() => void navigate({ to: preview ? "/auth" : "/personagens/novo" })}
          >
            <Footprints />
            Passo a passo
          </Button>
          <Button size="lg" onClick={create}>
            <Plus />
            Novo agente
          </Button>
        </div>
      </div>
      <section className="archive-banner">
        <img src={scenery.url} alt="Observatório abandonado em uma noite chuvosa" />
        <div className="banner-shade" />
        <div className="banner-copy">
          <span className="eyebrow">DOSSIÊ PESSOAL · ACESSO RESTRITO</span>
          <h2>
            Entre o conhecido
            <br />e o impossível.
          </h2>
          <span className="banner-detail">Seus agentes. Suas histórias. Seu outro lado.</span>
        </div>
        <div className="banner-stamp">
          <EclipseMark size={50} strokeWidth={1} />
          <span>
            DOCUMENTO
            <br />
            CONFIDENCIAL
          </span>
        </div>
      </section>
      <div className="collection-toolbar">
        <div className="collection-tabs">
          <span className="selected">
            Todos os agentes <span>{characters.length.toString().padStart(2, "0")}</span>
          </span>
          <span className="hidden sm:inline">Arquivo pessoal</span>
        </div>
        <div className="collection-actions">
          <div className="search-box">
            <Search size={16} />
            <Input
              aria-label="Buscar agente"
              placeholder="Buscar agente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => (preview ? void navigate({ to: "/auth" }) : file.current?.click())}
          >
            <Upload />
            <span className="hidden sm:inline">Importar ficha</span>
          </Button>
          <input
            type="file"
            accept="application/json,.json"
            ref={file}
            className="hidden"
            onChange={loadFile}
          />
        </div>
      </div>
      <div className="agent-grid">
        {filtered.map((ch, index) => (
          <AgentCard key={ch.id} character={ch} index={index} />
        ))}
        {preview && !search && <AgentCard character={exampleCharacter()} index={0} example />}
        <Button variant="ghost" className="new-agent-card" onClick={create}>
          <span className="new-agent-plus">
            <Plus size={25} />
          </span>
          <strong>Novo agente</strong>
          <span>Uma nova história para o arquivo</span>
          <ChevronRight size={18} />
        </Button>
      </div>
      {!preview && characters.length === 0 && (
        <div className="empty-archive">
          <FolderOpen size={22} />
          <p>Seu arquivo está pronto para o primeiro agente.</p>
        </div>
      )}
      {search && filtered.length === 0 && (
        <p className="text-muted-foreground py-8">Nenhum agente encontrado.</p>
      )}
      <div className="archive-note">
        <Shield size={17} />
        <span>Suas fichas são privadas. Você decide quando entrar em uma campanha.</span>
        <span className="ml-auto hidden sm:inline">CONEXÃO PROTEGIDA</span>
      </div>
      <Dialog open={modal} onOpenChange={setModal}>
        <DialogContent>
          <DialogTitle>{imported ? "Importar agente" : "Novo agente"}</DialogTitle>
          <DialogDescription>
            {imported
              ? "Confira o nome. A ficha será criada sem substituir seus agentes."
              : "Abra um novo dossiê de personagem."}
          </DialogDescription>
          <Field label="Nome do agente" value={name} onChange={setName} />
          {!imported && (
            <Choice
              label="Classe"
              value={className}
              onChange={setClassName}
              options={classOptions.map((x) => ({
                value: x,
                label: x,
              }))}
            />
          )}
          {!imported && (
            <Link to="/personagens/novo" className="link-button">
              Prefere criar passo a passo (atributos, origem, classe e trilha)?
            </Link>
          )}
          <Button onClick={submit} disabled={busy || !name.trim()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Plus />}
            {imported ? "Confirmar importação" : "Criar agente"}
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
function AgentCard({
  character,
  index,
  example = false,
}: {
  character: Character;
  index: number;
  example?: boolean;
}) {
  const sheet = character.sheet;
  const [portrait, setPortrait] = useState("");
  useEffect(() => {
    let active = true;
    if (example || !sheet.portrait) {
      setPortrait("");
      return;
    }
    void supabase.storage
      .from("portraits")
      .createSignedUrl(sheet.portrait, 3600)
      .then(({ data }) => {
        if (active) setPortrait(data?.signedUrl ?? "");
      });
    return () => {
      active = false;
    };
  }, [example, sheet.portrait]);
  const inner = (
    <>
      <div className="agent-cover">
        {portrait ? (
          <img
            src={portrait}
            alt={`Retrato de ${character.name}`}
            className={`agent-portrait ${isCutout(sheet.portrait) ? "cutout" : ""}`}
          />
        ) : (
          <img src={scenery.url} alt="" />
        )}
        <span className="agent-number">AGENTE / {(index + 1).toString().padStart(2, "0")}</span>
        {!portrait && (
          <div className="agent-emblem">
            <EclipseMark size={65} strokeWidth={0.75} />
          </div>
        )}
        <span className="nex-badge">NEX {sheet.nex}%</span>
      </div>
      <div className="agent-body">
        <div className="agent-meta">
          {sheet.className || "Sem classe"} <span>·</span> {sheet.origin || "Origem não definida"}
        </div>
        <h3>
          {character.name}
          <ArrowUpRight size={19} />
        </h3>
        <div className="agent-meters">
          {(
            [
              ["life", "PV"],
              ["sanity", "SAN"],
              ["effort", "PE"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className={`mini-meter ${key}`}>
              <span>{label}</span>
              <strong>
                {sheet.resources[key].current}
                <small> / {sheet.resources[key].max}</small>
              </strong>
              <progress
                value={sheet.resources[key].current}
                max={Math.max(1, sheet.resources[key].max)}
              />
            </div>
          ))}
        </div>
        <div className="agent-bottom">
          <span className="status-dot" />
          {example ? "FICHA DE EXEMPLO" : character.campaign_id ? "EM CAMPANHA" : "INDEPENDENTE"}
          <ChevronRight size={15} />
        </div>
      </div>
    </>
  );
  return example ? (
    <Link to="/ficha-exemplo" className="agent-card">
      {inner}
    </Link>
  ) : (
    <Link to="/personagens/$id" params={{ id: character.id }} className="agent-card">
      {inner}
    </Link>
  );
}
