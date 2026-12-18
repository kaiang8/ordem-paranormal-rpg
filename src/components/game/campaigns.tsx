import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Users,
  Plus,
  KeyRound,
  Copy,
  ArrowUpRight,
  Shield,
  LoaderCircle,
  Pencil,
  Trash2,
  LogOut,
  RefreshCw,
  UserMinus,
  LayoutDashboard,
  Eye,
} from "lucide-react";
import { EclipseMark } from "./eclipse-mark";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { campaignsQuery, campaignQuery, rollsQuery, itemUsesQuery } from "@/lib/game.queries";
import {
  createCampaign,
  joinCampaign,
  updateCampaign,
  deleteCampaign,
  leaveCampaign,
  removeCampaignPlayer,
  regenerateCampaignInvite,
} from "@/lib/game.functions";
import type { Character } from "@/lib/game";
import { Field } from "./fields";
import { useSession } from "./session";
import { useGameRealtime } from "./realtime";
import { RollHistory } from "./sheet";
import { CombatOrder } from "./combat";
import { useSignedUrls } from "./signed-urls";
import { AgentThumb } from "./sheet-parts";

function agentLine(character: Character) {
  const s = character.sheet;
  return `${s.player || "Jogador"} · ${s.className}${s.track ? ` (${s.track})` : ""} · NEX ${s.nex}%`;
}
export function CampaignsPage() {
  const { data } = useSuspenseQuery(campaignsQuery());
  const { user } = useSession();
  const [mode, setMode] = useState<"create" | "join" | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const create = useServerFn(createCampaign);
  const join = useServerFn(joinCampaign);
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function submit() {
    setBusy(true);
    try {
      const cid =
        mode === "create"
          ? (await create({ data: { name: name.trim(), description } })).id
          : await join({ data: { code: code.trim() } });
      await qc.invalidateQueries({ queryKey: ["campaigns"] });
      setMode(null);
      await navigate({ to: "/campanhas/$id", params: { id: cid } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível concluir.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="page-wrap">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span className="status-dot" /> ARQUIVO DE OPERAÇÕES
          </div>
          <h1>
            Suas campanhas<span className="heading-dot">.</span>
          </h1>
          <p>Histórias compartilhadas. O desconhecido nunca vem sozinho.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setMode("join")}>
            <KeyRound />
            Entrar com convite
          </Button>
          <Button onClick={() => setMode("create")}>
            <Plus />
            Criar campanha
          </Button>
        </div>
      </div>
      <div className="campaign-grid">
        {data.map((c) => (
          <Link key={c.id} to="/campanhas/$id" params={{ id: c.id }} className="campaign-card">
            <span className="eyebrow">
              <EclipseMark size={18} />
              {c.owner_id === user?.id ? "MESTRE" : "JOGADOR"}
            </span>
            <h2>
              {c.name}
              <ArrowUpRight size={20} />
            </h2>
            <p>{c.description || "Uma nova investigação aguarda."}</p>
            <span className="campaign-card-bottom">
              <Users size={15} />
              OPERAÇÃO ATIVA
            </span>
          </Link>
        ))}
      </div>
      {data.length === 0 && (
        <div className="campaign-empty">
          <Users size={48} strokeWidth={1} />
          <h2>Nenhuma operação em andamento</h2>
          <p>Crie uma campanha ou entre com o código do seu mestre.</p>
        </div>
      )}
      <Dialog
        open={mode !== null}
        onOpenChange={(o) => {
          if (!o) setMode(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{mode === "create" ? "Nova campanha" : "Entrar em campanha"}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Você será o mestre desta campanha."
              : "Use o código compartilhado pelo mestre."}
          </DialogDescription>
          {mode === "create" ? (
            <>
              <Field label="Nome da campanha" value={name} onChange={setName} />
              <label className="field-label">
                Descrição
                <Textarea
                  aria-label="Descrição da campanha"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>
            </>
          ) : (
            <Field label="Código de convite" value={code} onChange={setCode} />
          )}
          <Button
            disabled={busy || (mode === "create" ? !name.trim() : !code.trim())}
            onClick={submit}
          >
            {busy ? <LoaderCircle className="animate-spin" /> : <Plus />}
            {mode === "create" ? "Criar campanha" : "Entrar"}
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
type CampaignAction =
  | { type: "edit" }
  | { type: "delete" }
  | { type: "leave" }
  | { type: "invite" }
  | { type: "remove"; character: Character };
export function CampaignPage({ id }: { id: string }) {
  const { data } = useSuspenseQuery(campaignQuery(id));
  const { data: rolls } = useSuspenseQuery(rollsQuery({ campaign_id: id }));
  const { data: uses } = useSuspenseQuery(itemUsesQuery({ campaign_id: id }));
  const { user } = useSession();
  useGameRealtime(id, user?.id ?? null);
  const { campaign, characters, isMaster, teammates } = data;
  const portraits = useSignedUrls(characters.map((c) => c.sheet.portrait));
  const [action, setAction] = useState<CampaignAction | null>(null);
  const [name, setName] = useState(campaign.name);
  const [description, setDescription] = useState(campaign.description);
  const [busy, setBusy] = useState(false);
  const update = useServerFn(updateCampaign);
  const destroy = useServerFn(deleteCampaign);
  const leave = useServerFn(leaveCampaign);
  const removePlayer = useServerFn(removeCampaignPlayer);
  const regenerate = useServerFn(regenerateCampaignInvite);
  const qc = useQueryClient();
  const navigate = useNavigate();
  function openEdit() {
    setName(campaign.name);
    setDescription(campaign.description);
    setAction({ type: "edit" });
  }
  async function confirm() {
    if (!action) return;
    setBusy(true);
    try {
      if (action.type === "edit") {
        await update({ data: { id, name: name.trim(), description } });
        toast.success("Campanha atualizada.");
      } else if (action.type === "invite") {
        await regenerate({ data: { id } });
        toast.success("Novo convite gerado. O código antigo deixou de funcionar.");
      } else if (action.type === "remove") {
        await removePlayer({
          data: { campaign_id: id, user_id: action.character.owner_id },
        });
        toast.success("Jogador removido. As fichas dele voltaram a ser independentes.");
      } else {
        if (action.type === "delete") await destroy({ data: { id } });
        else await leave({ data: { id } });
        toast.success(action.type === "delete" ? "Campanha excluída." : "Você saiu da campanha.");
        setAction(null);
        await Promise.all([
          qc.invalidateQueries({ queryKey: ["campaigns"] }),
          qc.invalidateQueries({ queryKey: ["characters"] }),
          qc.invalidateQueries({ queryKey: ["character"] }),
        ]);
        await navigate({ to: "/campanhas" });
        return;
      }
      setAction(null);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["campaign", id] }),
        qc.invalidateQueries({ queryKey: ["campaigns"] }),
      ]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível concluir.");
    } finally {
      setBusy(false);
    }
  }
  const dialog =
    action?.type === "delete"
      ? {
          title: `Excluir ${campaign.name}?`,
          description:
            "A campanha, o histórico de rolagens e os usos registrados nela serão apagados. As fichas dos jogadores continuam existindo, como agentes independentes.",
          button: "Excluir campanha",
        }
      : action?.type === "leave"
        ? {
            title: `Sair de ${campaign.name}?`,
            description:
              "Suas fichas vinculadas voltam a ser independentes. Para voltar, você vai precisar de um novo convite do mestre.",
            button: "Sair da campanha",
          }
        : action?.type === "invite"
          ? {
              title: "Gerar novo convite?",
              description:
                "O código atual deixa de funcionar. Quem já está na campanha continua nela.",
              button: "Gerar novo convite",
            }
          : action?.type === "remove"
            ? {
                title: `Remover o jogador de ${action.character.name}?`,
                description:
                  "Todas as fichas desse jogador saem da campanha e voltam a ser independentes. Ele só volta com o código de convite; gere um novo se não quiser que ele retorne.",
                button: "Remover jogador",
              }
            : null;
  return (
    <main className="page-wrap">
      <Link to="/campanhas" className="text-muted-foreground text-sm">
        ← Campanhas
      </Link>
      <div className="page-heading mt-6">
        <div>
          <span className="eyebrow">{isMaster ? "PAINEL DO MESTRE" : "OPERAÇÃO EM ANDAMENTO"}</span>
          <h1>{campaign.name}</h1>
          <p>{campaign.description}</p>
        </div>
        <div className="campaign-actions">
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(campaign.invite_code);
                toast.success("Código de convite copiado.");
              } catch {
                toast.error("Não foi possível copiar.");
              }
            }}
          >
            <Copy />
            Copiar convite
          </Button>
          {isMaster ? (
            <>
              <Button asChild>
                <Link to="/campanhas/$id/mesa" params={{ id }}>
                  <LayoutDashboard />
                  Mesa do mestre
                </Link>
              </Button>
              <Button variant="outline" onClick={openEdit}>
                <Pencil />
                Editar
              </Button>
              <Button
                variant="ghost"
                title="Gerar novo código de convite"
                onClick={() => setAction({ type: "invite" })}
              >
                <RefreshCw />
                Novo convite
              </Button>
              <Button
                variant="ghost"
                className="text-destructive"
                onClick={() => setAction({ type: "delete" })}
              >
                <Trash2 />
                Excluir
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              className="text-destructive"
              onClick={() => setAction({ type: "leave" })}
            >
              <LogOut />
              Sair da campanha
            </Button>
          )}
        </div>
      </div>
      {!isMaster && <CombatOrder campaignId={id} characters={[...characters, ...teammates]} />}
      <div className="campaign-layout">
        <section>
          <div className="section-label">
            <h2>{isMaster ? "Agentes da campanha" : "Seus agentes vinculados"}</h2>
            <span>{characters.length}</span>
          </div>
          {characters.length === 0 ? (
            <div className="campaign-empty compact">
              <EclipseMark size={40} strokeWidth={1} />
              <p>Vincule um agente pela sua ficha.</p>
              <Button variant="outline" asChild>
                <Link to="/personagens">Abrir agentes</Link>
              </Button>
            </div>
          ) : (
            characters.map((c) => (
              <div key={c.id} className="campaign-agent-row">
                <Link to="/personagens/$id" params={{ id: c.id }} className="campaign-agent">
                  <AgentThumb character={c} url={portraits[c.sheet.portrait] ?? ""} />
                  <div className="campaign-agent-name">
                    <h3>{c.name}</h3>
                    <span>{agentLine(c)}</span>
                  </div>
                  <div className="campaign-resources">
                    <span className="text-life">
                      PV {c.sheet.resources.life.current}/{c.sheet.resources.life.max}
                    </span>
                    <span className="text-sanity">
                      SAN {c.sheet.resources.sanity.current}/{c.sheet.resources.sanity.max}
                    </span>
                    <span className="text-effort">
                      PE {c.sheet.resources.effort.current}/{c.sheet.resources.effort.max}
                    </span>
                  </div>
                  <ArrowUpRight size={17} />
                </Link>
                {isMaster && c.owner_id !== user?.id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    title={`Remover jogador de ${c.name}`}
                    aria-label={`Remover jogador de ${c.name}`}
                    onClick={() => setAction({ type: "remove", character: c })}
                  >
                    <UserMinus />
                  </Button>
                )}
              </div>
            ))
          )}
          {!isMaster && (
            <>
              <div className="section-label mt-8">
                <h2>Agentes da equipe</h2>
                <span>{teammates.length}</span>
              </div>
              {teammates.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  Nenhum colega vinculou um agente a esta campanha ainda.
                </p>
              ) : (
                teammates.map((c) => (
                  <Link
                    key={c.id}
                    to="/personagens/$id"
                    params={{ id: c.id }}
                    className="campaign-agent"
                  >
                    <AgentThumb character={c} url={c.shared?.portrait ?? ""} />
                    <div className="campaign-agent-name">
                      <h3>{c.name}</h3>
                      <span>{agentLine(c)}</span>
                    </div>
                    <div className="campaign-resources">
                      <span className="text-life">
                        PV {c.sheet.resources.life.current}/{c.sheet.resources.life.max}
                      </span>
                      <span className="text-sanity">
                        SAN {c.sheet.resources.sanity.current}/{c.sheet.resources.sanity.max}
                      </span>
                      <span className="text-effort">
                        PE {c.sheet.resources.effort.current}/{c.sheet.resources.effort.max}
                      </span>
                    </div>
                    <Eye size={17} aria-label="Só leitura" />
                  </Link>
                ))
              )}
            </>
          )}
          <div className="archive-note">
            <Shield size={16} />
            <span>
              {isMaster
                ? "Você ajusta PV, SAN e PE; o dono gerencia os demais dados da ficha."
                : "Você vê as fichas da equipe, mas só altera a sua. Testes nas fichas dos colegas não são registrados."}
            </span>
          </div>
        </section>
        <section>
          <div className="section-label">
            <h2>Atividade da campanha</h2>
            <span>{isMaster ? "ROLAGENS + USOS" : "VISÍVEIS PARA VOCÊ"}</span>
          </div>
          <RollHistory rolls={rolls} uses={uses} />
        </section>
      </div>
      <Dialog
        open={action?.type === "edit"}
        onOpenChange={(open) => {
          if (!open) setAction(null);
        }}
      >
        <DialogContent>
          <DialogTitle>Editar campanha</DialogTitle>
          <DialogDescription>Nome e descrição aparecem para todos os jogadores.</DialogDescription>
          <Field label="Nome da campanha" value={name} onChange={setName} />
          <label className="field-label">
            Descrição
            <Textarea
              aria-label="Descrição da campanha"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          <Button disabled={busy || !name.trim()} onClick={() => void confirm()}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Pencil />}
            Salvar campanha
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setAction(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{dialog?.title}</DialogTitle>
          <DialogDescription>{dialog?.description}</DialogDescription>
          <Button
            variant={action?.type === "invite" ? "default" : "destructive"}
            disabled={busy}
            onClick={() => void confirm()}
          >
            {busy && <LoaderCircle className="animate-spin" />}
            {dialog?.button}
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  );
}
