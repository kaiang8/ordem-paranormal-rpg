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
  Fingerprint,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { campaignsQuery, campaignQuery, rollsQuery, itemUsesQuery } from "@/lib/game.queries";
import { createCampaign, joinCampaign } from "@/lib/game.functions";
import { Field } from "./fields";
import { useSession } from "./session";
import { useGameRealtime } from "./realtime";
import { RollHistory } from "./sheet";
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
              <Fingerprint size={18} />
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
export function CampaignPage({ id }: { id: string }) {
  const { data } = useSuspenseQuery(campaignQuery(id));
  const { data: rolls } = useSuspenseQuery(rollsQuery({ campaign_id: id }));
  const { data: uses } = useSuspenseQuery(itemUsesQuery({ campaign_id: id }));
  const { user } = useSession();
  useGameRealtime(id, user?.id ?? null);
  const { campaign, characters, isMaster } = data;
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
      </div>
      <div className="campaign-layout">
        <section>
          <div className="section-label">
            <h2>{isMaster ? "Agentes da campanha" : "Seus agentes vinculados"}</h2>
            <span>{characters.length}</span>
          </div>
          {characters.length === 0 ? (
            <div className="campaign-empty compact">
              <Fingerprint size={40} strokeWidth={1} />
              <p>Vincule um agente pela sua ficha.</p>
              <Button variant="outline" asChild>
                <Link to="/personagens">Abrir agentes</Link>
              </Button>
            </div>
          ) : (
            characters.map((c) => (
              <Link
                key={c.id}
                to="/personagens/$id"
                params={{ id: c.id }}
                className="campaign-agent"
              >
                <div>
                  <h3>{c.name}</h3>
                  <span>
                    {c.sheet.player || "Jogador"} · {c.sheet.className} · NEX {c.sheet.nex}%
                  </span>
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
            ))
          )}
          <div className="archive-note">
            <Shield size={16} />
            <span>
              {isMaster
                ? "Você ajusta PV, SAN e PE; o dono gerencia os demais dados da ficha."
                : "Cada jogador mantém sua própria ficha."}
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
    </main>
  );
}
