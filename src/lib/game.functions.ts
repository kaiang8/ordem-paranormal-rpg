import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  applyAutomaticRules,
  mergeOwnerSheet,
  clampResource,
  resourceKeys,
  sheetSchema,
  itemSchema,
  versionCosts,
  canPay,
  applyOnUse,
  itemCosts,
  creatureDataSchema,
  conditionInputSchema,
  conditionEffectsSchema,
  type AppliedCondition,
  type Combat,
  type Combatant,
  type Condition,
  type Creature,
  type Item,
  type Sheet,
  type Character,
  type Campaign,
  type GameRoll,
  type ItemUse,
} from "./game";
import { rollDice } from "./dice";
import { officialCondition, officialConditions } from "./catalog/conditions";
const id = z.object({ id: z.uuid() });
function check(error: { message: string } | null) {
  if (error) throw new Error("Não foi possível concluir a operação. Tente novamente.");
}
function character(row: {
  id: string;
  owner_id: string;
  campaign_id: string | null;
  name: string;
  sheet: unknown;
  updated_at: string;
}): Character {
  return { ...row, sheet: applyAutomaticRules(sheetSchema.parse(row.sheet)) };
}
/** As anotações do agente são só do dono: nem o mestre nem os colegas as recebem. */
function forViewer(ch: Character, viewerId: string, teammate = false): Character {
  if (ch.owner_id === viewerId) return ch;
  return {
    ...ch,
    sheet: {
      ...ch.sheet,
      notes: "",
      notices: [],
      offers: [],
      // Itens secretos: o mestre vê, os colegas não.
      items: teammate ? ch.sheet.items.filter((item) => !item.secret) : ch.sheet.items,
    },
  };
}
async function admin() {
  return (await import("@/integrations/supabase/client.server")).supabaseAdmin;
}
/** Links temporários do retrato e das fotos de itens para quem não pode lê-los direto. */
async function sharedImages(ch: Character) {
  const paths = [ch.sheet.portrait, ...ch.sheet.items.map((item) => item.image)].filter(Boolean);
  if (paths.length === 0) return { portrait: "", images: {} };
  const { data } = await (await admin()).storage.from("portraits").createSignedUrls(paths, 3600);
  const images: Record<string, string> = {};
  for (const entry of data ?? [])
    if (entry.path && entry.signedUrl) images[entry.path] = entry.signedUrl;
  return { portrait: images[ch.sheet.portrait] ?? "", images };
}
/**
 * Fichas dos colegas de campanha, só para leitura. Ficam de fora as fichas do mestre
 * e as do próprio jogador (que ele já lê normalmente).
 */
async function teammates(campaignId: string, viewerId: string, onlyId?: string) {
  const db = await admin();
  const { data: campaign, error } = await db
    .from("campaigns")
    .select("id,owner_id")
    .eq("id", campaignId)
    .maybeSingle();
  check(error);
  if (!campaign) return [];
  const { data: member, error: memberError } = await db
    .from("campaign_members")
    .select("user_id")
    .eq("campaign_id", campaignId)
    .eq("user_id", viewerId)
    .maybeSingle();
  check(memberError);
  if (!member && campaign.owner_id !== viewerId) return [];
  let query = db
    .from("characters")
    .select("*")
    .eq("campaign_id", campaignId)
    .neq("owner_id", campaign.owner_id)
    .neq("owner_id", viewerId);
  if (onlyId) query = query.eq("id", onlyId);
  const { data: rows, error: rowsError } = await query.order("name").limit(100);
  check(rowsError);
  return (rows ?? []).map((row) => forViewer(character(row), viewerId, true));
}
export const listCharacters = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("characters")
      .select("*")
      .eq("owner_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(100);
    check(error);
    return (data ?? []).map(character);
  });
export const getCharacter = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("characters")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    check(error);
    if (row) return forViewer(character(row), context.userId);
    // Colega de campanha: leitura pelo servidor, depois de conferir que ele está na campanha.
    const { data: target, error: targetError } = await (
      await admin()
    )
      .from("characters")
      .select("campaign_id")
      .eq("id", data.id)
      .maybeSingle();
    check(targetError);
    const [shared] = target?.campaign_id
      ? await teammates(target.campaign_id, context.userId, data.id)
      : [];
    if (!shared) throw new Error("Ficha não encontrada.");
    return { ...shared, shared: await sharedImages(shared) };
  });
export const saveCharacter = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        id: z.uuid().optional(),
        name: z.string().min(1).max(120),
        sheet: sheetSchema,
        campaign_id: z.uuid().nullable(),
        // Última versão do servidor que o navegador conhecia; permite juntar alterações
        // feitas em paralelo (ex.: mestre ajustando PV/SAN/PE) em vez de sobrescrevê-las.
        base: z
          .object({
            updated_at: z.string().min(1).max(64),
            resources: sheetSchema.shape.resources,
            items: sheetSchema.shape.items,
            offers: sheetSchema.shape.offers,
            notices: sheetSchema.shape.notices,
            activeEffects: sheetSchema.shape.activeEffects,
            tempPoints: sheetSchema.shape.tempPoints,
            campaign_id: z.uuid().nullable(),
          })
          .optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    if (!data.id) {
      const { data: row, error } = await context.supabase
        .from("characters")
        .insert({
          name: data.name,
          sheet: JSON.parse(JSON.stringify(applyAutomaticRules(data.sheet))),
          campaign_id: data.campaign_id,
          updated_at: new Date().toISOString(),
          owner_id: context.userId,
        })
        .select("*")
        .single();
      check(error);
      if (!row) throw new Error("Ficha não encontrada.");
      return character(row);
    }
    for (let attempt = 0; attempt < 4; attempt++) {
      const { data: current, error: readError } = await context.supabase
        .from("characters")
        .select("id,sheet,campaign_id,updated_at")
        .eq("id", data.id)
        .eq("owner_id", context.userId)
        .maybeSingle();
      check(readError);
      if (!current) throw new Error("Ficha não encontrada.");
      let sheet = data.sheet;
      let campaignId = data.campaign_id;
      if (data.base && current.updated_at !== data.base.updated_at) {
        const stored = sheetSchema.safeParse(current.sheet);
        if (stored.success) sheet = mergeOwnerSheet(sheet, data.base, stored.data);
        if (data.campaign_id === data.base.campaign_id) campaignId = current.campaign_id;
      }
      const { data: row, error } = await context.supabase
        .from("characters")
        .update({
          name: data.name,
          sheet: JSON.parse(JSON.stringify(applyAutomaticRules(sheet))),
          campaign_id: campaignId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id)
        .eq("owner_id", context.userId)
        .eq("updated_at", current.updated_at)
        .select("*")
        .maybeSingle();
      check(error);
      if (row) return character(row);
    }
    throw new Error("A ficha foi alterada em outro lugar ao mesmo tempo. Tente salvar novamente.");
  });
export const saveCharacterResources = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ id: z.uuid(), resources: sheetSchema.shape.resources }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .rpc("update_character_resources", {
        actor_id: context.userId,
        target_id: data.id,
        new_resources: JSON.parse(JSON.stringify(data.resources)),
      })
      .single();
    check(error);
    if (!row) throw new Error("Você não pode alterar os recursos desta ficha.");
    return character(row);
  });
export const useCharacterItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ character_id: z.uuid(), item_id: z.string().min(1).max(200) }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .rpc("use_character_item", {
        actor_id: context.userId,
        target_id: data.character_id,
        requested_item_id: data.item_id,
      })
      .single();
    if (error) {
      if (error.message.includes("INSUFFICIENT_RESOURCES"))
        throw new Error("PV, sanidade ou PE insuficientes para este uso.");
      if (error.message.includes("EMPTY_CONSUMABLE")) throw new Error("Este consumível acabou.");
      if (error.message.includes("ITEM_NOT_USABLE"))
        throw new Error("Este item não pode ser usado.");
      throw new Error("Não foi possível usar este registro. Atualize a ficha e tente novamente.");
    }
    if (!row) throw new Error("Ficha não encontrada.");
    return character(row);
  });
/** Ritual nas versões Discente ou Verdadeira: desconta o custo maior e registra o uso. */
export const useRitualVersion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        character_id: z.uuid(),
        item_id: z.string().min(1).max(200),
        version: z.enum(["discente", "verdadeiro"]),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const state: { used: { item: Item; costs: ReturnType<typeof versionCosts> } | null } = {
      used: null,
    };
    const saved = await mutateSheet(data.character_id, (sheet, row) => {
      if (row.owner_id !== context.userId) throw new Error("Só o dono pode usar este ritual.");
      const item = sheet.items.find((entry) => entry.id === data.item_id);
      if (!item || item.kind !== "rituais") throw new Error("Ritual não encontrado.");
      const extra = data.version === "discente" ? item.discentCost : item.trueCost;
      if (extra <= 0) throw new Error("Este ritual não tem essa versão.");
      const costs = versionCosts(item, data.version);
      if (!canPay(sheet, costs)) throw new Error("PV, sanidade ou PE insuficientes para este uso.");
      state.used = { item, costs };
      return {
        ...sheet,
        resources: {
          life: { ...sheet.resources.life, current: sheet.resources.life.current - costs.life },
          sanity: {
            ...sheet.resources.sanity,
            current: sheet.resources.sanity.current - costs.sanity,
          },
          effort: {
            ...sheet.resources.effort,
            current: sheet.resources.effort.current - costs.effort,
          },
        },
      };
    });
    const used = state.used;
    if (!saved || !used) throw new Error("Ficha não encontrada.");
    const { error } = await (await admin()).from("item_uses").insert({
      owner_id: context.userId,
      character_id: saved.id,
      campaign_id: saved.campaign_id,
      character_name: saved.name,
      item_id: used.item.id,
      item_kind: "rituais",
      item_name: `${used.item.name} (${data.version === "discente" ? "Discente" : "Verdadeiro"})`,
      costs: used.costs,
      quantity_used: 0,
    });
    check(error);
    return saved;
  });
export const listItemUses = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({ character_id: z.uuid().optional(), campaign_id: z.uuid().optional() })
      .refine((x) => x.character_id || x.campaign_id)
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    let query = context.supabase.from("item_uses").select("*");
    if (data.campaign_id) query = query.eq("campaign_id", data.campaign_id);
    else if (data.character_id) query = query.eq("character_id", data.character_id);
    const { data: rows, error } = await query.order("created_at", { ascending: false }).limit(60);
    check(error);
    return (rows ?? []) as unknown as ItemUse[];
  });
export const deleteCharacter = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("characters")
      .delete()
      .eq("id", data.id)
      .eq("owner_id", context.userId);
    check(error);
    return true;
  });
export const listCampaigns = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("campaigns")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    check(error);
    return (data ?? []) as Campaign[];
  });
export const createCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ name: z.string().min(1).max(120), description: z.string().max(5000) }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("campaigns")
      .insert({ ...data, owner_id: context.userId })
      .select("*")
      .single();
    check(error);
    if (!row) throw new Error("Campanha não criada.");
    return row;
  });
export const joinCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ code: z.uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: cid, error } = await context.supabase.rpc("join_campaign", { code: data.code });
    if (error) throw new Error("Convite inválido ou indisponível.");
    return String(cid);
  });
export const getCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { data: campaign, error } = await context.supabase
      .from("campaigns")
      .select("*")
      .eq("id", data.id)
      .single();
    check(error);
    if (!campaign) throw new Error("Campanha não encontrada.");
    const { data: chars, error: ce } = await context.supabase
      .from("characters")
      .select("*")
      .eq("campaign_id", data.id)
      .order("name")
      .limit(100);
    check(ce);
    const isMaster = campaign.owner_id === context.userId;
    const team = isMaster ? [] : await teammates(data.id, context.userId);
    return {
      campaign: campaign as Campaign,
      characters: (chars ?? []).map((row) => forViewer(character(row), context.userId)),
      teammates: await Promise.all(
        team.map(async (ch) => ({ ...ch, shared: await sharedImages(ch) })),
      ),
      isMaster,
    };
  });
export const listRolls = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({ character_id: z.uuid().optional(), campaign_id: z.uuid().optional() })
      .refine((x) => x.character_id || x.campaign_id)
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    let query = context.supabase.from("rolls").select("*");
    if (data.campaign_id) query = query.eq("campaign_id", data.campaign_id);
    else if (data.character_id) query = query.eq("character_id", data.character_id);
    const { data: rows, error } = await query.order("created_at", { ascending: false }).limit(60);
    check(error);
    return (rows ?? []) as unknown as GameRoll[];
  });
export const createRoll = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        character_id: z.uuid(),
        label: z.string().min(1).max(120),
        expression: z.string().max(100),
        audience: z.enum(["all", "private"]),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: ch, error } = await context.supabase
      .from("characters")
      .select("id,owner_id,campaign_id,name")
      .eq("id", data.character_id)
      .eq("owner_id", context.userId)
      .single();
    check(error);
    if (!ch) throw new Error("Você só pode rolar pela sua ficha.");
    if (ch.campaign_id) {
      const { data: campaign } = await context.supabase
        .from("campaigns")
        .select("id")
        .eq("id", ch.campaign_id)
        .maybeSingle();
      if (!campaign) throw new Error("Você não participa mais desta campanha.");
    }
    const result = rollDice(data.expression);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error: re } = await supabaseAdmin
      .from("rolls")
      .insert({
        owner_id: context.userId,
        character_id: ch.id,
        campaign_id: ch.campaign_id,
        character_name: ch.name,
        label: data.label,
        expression: data.expression,
        result,
        audience: ch.campaign_id ? data.audience : "private",
      })
      .select("*")
      .single();
    check(re);
    return row as unknown as GameRoll;
  });
const campaignInput = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(120),
  description: z.string().max(5000),
});
export const updateCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => campaignInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("campaigns")
      .update({ name: data.name, description: data.description })
      .eq("id", data.id)
      .eq("owner_id", context.userId)
      .select("*")
      .maybeSingle();
    check(error);
    if (!row) throw new Error("Só o mestre pode editar esta campanha.");
    return row as Campaign;
  });
export const deleteCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    // Fichas vinculadas voltam a ser independentes (ON DELETE SET NULL); rolagens,
    // usos e membros da campanha são apagados junto (ON DELETE CASCADE).
    const { data: rows, error } = await context.supabase
      .from("campaigns")
      .delete()
      .eq("id", data.id)
      .eq("owner_id", context.userId)
      .select("id");
    check(error);
    if (!rows || rows.length === 0) throw new Error("Só o mestre pode excluir esta campanha.");
    return true;
  });
async function detachPlayer(campaignId: string, userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error: unlinkError } = await supabaseAdmin
    .from("characters")
    .update({ campaign_id: null, updated_at: new Date().toISOString() })
    .eq("campaign_id", campaignId)
    .eq("owner_id", userId);
  check(unlinkError);
  const { error } = await supabaseAdmin
    .from("campaign_members")
    .delete()
    .eq("campaign_id", campaignId)
    .eq("user_id", userId);
  check(error);
}
export const leaveCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { data: campaign, error } = await context.supabase
      .from("campaigns")
      .select("id,owner_id")
      .eq("id", data.id)
      .maybeSingle();
    check(error);
    if (!campaign) throw new Error("Campanha não encontrada.");
    if (campaign.owner_id === context.userId)
      throw new Error("O mestre não pode sair da própria campanha. Exclua-a se preferir.");
    await detachPlayer(data.id, context.userId);
    return true;
  });
export const removeCampaignPlayer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ campaign_id: z.uuid(), user_id: z.uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { data: campaign, error } = await context.supabase
      .from("campaigns")
      .select("id,owner_id")
      .eq("id", data.campaign_id)
      .eq("owner_id", context.userId)
      .maybeSingle();
    check(error);
    if (!campaign) throw new Error("Só o mestre pode remover jogadores.");
    if (data.user_id === context.userId) throw new Error("Você não pode remover a si mesmo.");
    await detachPlayer(data.campaign_id, data.user_id);
    return true;
  });
export const regenerateCampaignInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("campaigns")
      .update({ invite_code: crypto.randomUUID() })
      .eq("id", data.id)
      .eq("owner_id", context.userId)
      .select("*")
      .maybeSingle();
    check(error);
    if (!row) throw new Error("Só o mestre pode trocar o convite.");
    return row as Campaign;
  });
async function masterCharacter(
  supabase: SupabaseClient<Database>,
  userId: string,
  characterId: string,
) {
  const { data: ch, error } = await supabase
    .from("characters")
    .select("id,name,sheet,campaign_id,campaigns!inner(owner_id)")
    .eq("id", characterId)
    .eq("campaigns.owner_id", userId)
    .maybeSingle();
  check(error);
  if (!ch) throw new Error("Só o mestre da campanha pode fazer isso por esta ficha.");
  return {
    id: ch.id,
    name: ch.name,
    sheet: ch.sheet as unknown,
    campaign_id: ch.campaign_id as string,
  };
}
/** Ajuste rápido do mestre: soma (ou subtrai) de um recurso atual, sem passar do máximo. */
export const adjustCharacterResource = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        id: z.uuid(),
        key: z.enum(resourceKeys),
        delta: z.number().int().min(-9999).max(9999),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const ch = await masterCharacter(context.supabase, context.userId, data.id);
    const sheet = sheetSchema.parse(ch.sheet);
    const target = sheet.resources[data.key];
    const resources = {
      ...sheet.resources,
      [data.key]: { ...target, current: clampResource(target.current + data.delta, target.max) },
    };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .rpc("update_character_resources", {
        actor_id: context.userId,
        target_id: data.id,
        new_resources: JSON.parse(JSON.stringify(resources)),
      })
      .single();
    check(error);
    if (!row) throw new Error("Não foi possível ajustar este recurso.");
    return character(row);
  });
/** Rolagem feita pelo mestre por um agente da campanha (atributo ou perícia). */
export const createMasterRoll = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        character_id: z.uuid(),
        label: z.string().min(1).max(120),
        expression: z.string().max(100),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const ch = await masterCharacter(context.supabase, context.userId, data.character_id);
    const result = rollDice(data.expression);
    // Na ficha de um jogador a rolagem do mestre é pública e identificada;
    // nas fichas do próprio mestre ela continua secreta.
    const { data: owner } = await context.supabase
      .from("characters")
      .select("owner_id")
      .eq("id", ch.id)
      .single();
    const own = owner?.owner_id === context.userId;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("rolls")
      .insert({
        owner_id: context.userId,
        character_id: ch.id,
        campaign_id: ch.campaign_id,
        character_name: ch.name,
        label: own ? data.label : `${data.label} (rolado pelo mestre)`,
        expression: data.expression,
        result,
        audience: own ? "private" : "all",
      })
      .select("*")
      .single();
    check(error);
    return row as unknown as GameRoll;
  });

/* ===== Itens: entregas do mestre, remoções, anexos e trocas entre jogadores ===== */
type SheetRow = Database["public"]["Tables"]["characters"]["Row"];
function notice(text: string) {
  return { id: crypto.randomUUID(), text: text.slice(0, 300), at: new Date().toISOString() };
}
/**
 * Altera a ficha de alguém pelo servidor. Confere a versão antes de gravar e tenta de novo
 * se a ficha mudou no meio; o salvamento do dono depois junta as duas versões.
 */
async function mutateSheet(
  characterId: string,
  change: (sheet: Sheet, row: SheetRow) => Sheet | null,
): Promise<Character | null> {
  const db = await admin();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: row, error } = await db
      .from("characters")
      .select("*")
      .eq("id", characterId)
      .maybeSingle();
    check(error);
    if (!row) throw new Error("Ficha não encontrada.");
    const next = change(sheetSchema.parse(row.sheet), row);
    if (!next) return null;
    const { data: saved, error: saveError } = await db
      .from("characters")
      .update({ sheet: JSON.parse(JSON.stringify(next)), updated_at: new Date().toISOString() })
      .eq("id", characterId)
      .eq("updated_at", row.updated_at)
      .select("*")
      .maybeSingle();
    check(saveError);
    if (saved) return character(saved);
  }
  throw new Error("A ficha estava sendo alterada ao mesmo tempo. Tente de novo.");
}
/** Copia imagens e anexos para a pasta do novo dono, para ele continuar tendo acesso. */
async function copyItemFiles(item: Item, toOwner: string): Promise<Item> {
  const bucket = (await admin()).storage.from("portraits");
  const copy = async (path: string) => {
    const target = `${toOwner}/items/${crypto.randomUUID()}${/-alpha$/.test(path) ? "-alpha" : ""}`;
    const { error } = await bucket.copy(path, target);
    if (error) throw new Error("Não foi possível copiar um anexo do item.");
    return target;
  };
  return {
    ...item,
    image: item.image ? await copy(item.image) : "",
    attachments: await Promise.all(
      item.attachments.map(async (file) => ({ ...file, path: await copy(file.path) })),
    ),
  };
}
async function removeFiles(paths: string[]) {
  const list = paths.filter(Boolean);
  if (list.length) await (await admin()).storage.from("portraits").remove(list);
}
const giftItem = itemSchema;
export const giveItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        campaign_id: z.uuid(),
        targets: z.array(z.uuid()).min(1).max(30),
        item: giftItem,
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: campaign, error } = await context.supabase
      .from("campaigns")
      .select("id")
      .eq("id", data.campaign_id)
      .eq("owner_id", context.userId)
      .maybeSingle();
    check(error);
    if (!campaign) throw new Error("Só o mestre da campanha pode dar itens.");
    const uploaded = [data.item.image, ...data.item.attachments.map((file) => file.path)].filter(
      Boolean,
    );
    if (uploaded.some((path) => !path.startsWith(`${context.userId}/`)))
      throw new Error("Anexo inválido.");
    const { data: targets, error: targetError } = await (
      await admin()
    )
      .from("characters")
      .select("id,owner_id")
      .eq("campaign_id", data.campaign_id)
      .in("id", data.targets);
    check(targetError);
    if (!targets?.length) throw new Error("Nenhum agente válido foi escolhido.");
    for (const target of targets) {
      const copied = await copyItemFiles(data.item, target.owner_id);
      await mutateSheet(target.id, (sheet) => ({
        ...sheet,
        items: [
          ...sheet.items,
          { ...copied, id: crypto.randomUUID(), equipped: false, newFrom: "Mestre" },
        ],
        notices:
          target.owner_id === context.userId
            ? sheet.notices
            : [notice(`O mestre te deu: ${data.item.name}`), ...sheet.notices].slice(0, 30),
      }));
    }
    await removeFiles(uploaded);
    return { delivered: targets.length };
  });
export const removeCharacterItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ character_id: z.uuid(), item_id: z.string().min(1).max(100) }).parse(input),
  )
  .handler(async ({ context, data }) => {
    await masterCharacter(context.supabase, context.userId, data.character_id);
    let removed: Item | undefined;
    const saved = await mutateSheet(data.character_id, (sheet, row) => {
      removed = sheet.items.find((entry) => entry.id === data.item_id);
      if (!removed) return null;
      return {
        ...sheet,
        items: sheet.items.filter((entry) => entry.id !== data.item_id),
        offers: sheet.offers.filter((offer) => offer.itemId !== data.item_id),
        notices:
          row.owner_id === context.userId
            ? sheet.notices
            : [notice(`O mestre removeu: ${removed.name}`), ...sheet.notices].slice(0, 30),
      };
    });
    if (removed) await removeFiles([removed.image, ...removed.attachments.map((f) => f.path)]);
    return saved;
  });
/** Links temporários das fotos e anexos dos itens que quem pediu pode ver. */
export const signItemFiles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("characters")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    check(error);
    let items: Item[] = [];
    if (row) items = sheetSchema.parse(row.sheet).items;
    else {
      const { data: target } = await (
        await admin()
      )
        .from("characters")
        .select("campaign_id")
        .eq("id", data.id)
        .maybeSingle();
      const [shared] = target?.campaign_id
        ? await teammates(target.campaign_id, context.userId, data.id)
        : [];
      items = shared?.sheet.items ?? [];
    }
    const paths = items.flatMap((item) => [item.image, ...item.attachments.map((f) => f.path)]);
    const list = [...new Set(paths.filter(Boolean))];
    if (list.length === 0) return {} as Record<string, string>;
    const { data: signed } = await (
      await admin()
    ).storage
      .from("portraits")
      .createSignedUrls(list, 3600);
    const urls: Record<string, string> = {};
    for (const entry of signed ?? [])
      if (entry.path && entry.signedUrl) urls[entry.path] = entry.signedUrl;
    return urls;
  });
async function ownCharacter(
  supabase: SupabaseClient<Database>,
  userId: string,
  characterId: string,
) {
  const { data: row, error } = await supabase
    .from("characters")
    .select("*")
    .eq("id", characterId)
    .eq("owner_id", userId)
    .maybeSingle();
  check(error);
  if (!row) throw new Error("Esta ficha não é sua.");
  return character(row);
}
export const offerItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        character_id: z.uuid(),
        item_id: z.string().min(1).max(100),
        quantity: z.number().int().min(1).max(999),
        to: z.uuid(),
        secret: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const giver = await ownCharacter(context.supabase, context.userId, data.character_id);
    if (!giver.campaign_id) throw new Error("Vincule o agente a uma campanha para trocar itens.");
    const [target] = await teammates(giver.campaign_id, context.userId, data.to);
    if (!target) throw new Error("Esse agente não está disponível para trocas.");
    const item = giver.sheet.items.find((entry) => entry.id === data.item_id);
    if (!item) throw new Error("Item não encontrado.");
    const available = Math.max(1, item.quantity);
    if (data.quantity > available) throw new Error("Quantidade maior do que você tem.");
    return mutateSheet(giver.id, (sheet) => ({
      ...sheet,
      offers: [
        ...sheet.offers.filter((offer) => !(offer.itemId === item.id && offer.to === target.id)),
        {
          id: crypto.randomUUID(),
          itemId: item.id,
          itemName: item.name,
          quantity: data.quantity,
          to: target.id,
          toName: target.name,
          secret: data.secret,
          at: new Date().toISOString(),
        },
      ].slice(-50),
    }));
  });
export const incomingOffers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const receiver = await ownCharacter(context.supabase, context.userId, data.id);
    if (!receiver.campaign_id) return [];
    const { data: rows, error } = await (
      await admin()
    )
      .from("characters")
      .select("id,name,sheet")
      .eq("campaign_id", receiver.campaign_id)
      .neq("id", receiver.id)
      .limit(100);
    check(error);
    return (rows ?? []).flatMap((row) =>
      (sheetSchema.safeParse(row.sheet).data?.offers ?? [])
        .filter((offer) => offer.to === receiver.id)
        .map((offer) => ({ from: row.id, fromName: row.name, offer })),
    );
  });
export const respondOffer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        character_id: z.uuid(),
        from: z.uuid(),
        offer_id: z.string().min(1).max(100),
        accept: z.boolean(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const receiver = await ownCharacter(context.supabase, context.userId, data.character_id);
    const state: { moved: Item | null; fullyMoved: boolean } = { moved: null, fullyMoved: false };
    await mutateSheet(data.from, (sheet, row) => {
      const offer = sheet.offers.find(
        (entry) => entry.id === data.offer_id && entry.to === receiver.id,
      );
      if (!offer || row.campaign_id !== receiver.campaign_id) return null;
      const offers = sheet.offers.filter((entry) => entry.id !== offer.id);
      if (!data.accept)
        return {
          ...sheet,
          offers,
          notices: [notice(`${receiver.name} recusou: ${offer.itemName}`), ...sheet.notices].slice(
            0,
            30,
          ),
        };
      const item = sheet.items.find((entry) => entry.id === offer.itemId);
      if (!item || offer.quantity > Math.max(1, item.quantity))
        return {
          ...sheet,
          offers,
          notices: [
            notice(
              `A troca de ${offer.itemName} com ${receiver.name} não aconteceu: o item mudou.`,
            ),
            ...sheet.notices,
          ].slice(0, 30),
        };
      const fullyMoved = item.quantity <= offer.quantity;
      state.fullyMoved = fullyMoved;
      state.moved = {
        ...item,
        quantity: item.quantity > 0 ? offer.quantity : item.quantity,
        equipped: false,
        secret: offer.secret,
      };
      return {
        ...sheet,
        offers: offers.filter((entry) => !(fullyMoved && entry.itemId === item.id)),
        items: fullyMoved
          ? sheet.items.filter((entry) => entry.id !== item.id)
          : sheet.items.map((entry) =>
              entry.id === item.id
                ? { ...entry, quantity: entry.quantity - offer.quantity }
                : entry,
            ),
        notices: [
          notice(
            `${receiver.name} aceitou: ${offer.itemName}${offer.quantity > 1 ? ` (${offer.quantity})` : ""}`,
          ),
          ...sheet.notices,
        ].slice(0, 30),
      };
    });
    const received = state.moved;
    if (!received) return { accepted: false };
    const { data: giverRow } = await (
      await admin()
    )
      .from("characters")
      .select("name")
      .eq("id", data.from)
      .maybeSingle();
    const copied = await copyItemFiles(received, receiver.owner_id);
    await mutateSheet(receiver.id, (sheet) => ({
      ...sheet,
      items: [
        ...sheet.items,
        { ...copied, id: crypto.randomUUID(), newFrom: giverRow?.name ?? "um colega" },
      ],
    }));
    if (state.fullyMoved)
      await removeFiles([received.image, ...received.attachments.map((file) => file.path)]);
    return { accepted: true };
  });

// ======================= Criaturas, condições e combate =======================
type Db = SupabaseClient<Database>;
/** A campanha, se quem pede é mestre ou jogador dela (a leitura passa pela RLS). */
async function campaignFor(supabase: Db, userId: string, campaignId: string) {
  const { data, error } = await supabase
    .from("campaigns")
    .select("id,owner_id")
    .eq("id", campaignId)
    .maybeSingle();
  check(error);
  if (!data) throw new Error("Campanha não encontrada.");
  return { ...data, isMaster: data.owner_id === userId };
}
async function requireMaster(supabase: Db, userId: string, campaignId: string) {
  const campaign = await campaignFor(supabase, userId, campaignId);
  if (!campaign.isMaster) throw new Error("Só o mestre da campanha pode fazer isso.");
  return campaign;
}
function creatureRow(row: {
  id: string;
  owner_id: string;
  name: string;
  image: string;
  data: unknown;
  updated_at: string;
}): Creature {
  return { ...row, data: creatureDataSchema.parse(row.data ?? {}) };
}
function conditionRow(row: {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  effects: unknown;
  source_id: string | null;
  updated_at: string;
}): Condition {
  return { ...row, effects: conditionEffectsSchema.parse(row.effects ?? []) };
}
export const listCreatures = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("creatures")
      .select("*")
      .eq("owner_id", context.userId)
      .order("name")
      .limit(500);
    check(error);
    return (data ?? []).map(creatureRow);
  });
export const saveCreature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        id: z.uuid().optional(),
        name: z.string().trim().min(1).max(120),
        image: z.string().max(300).default(""),
        data: creatureDataSchema,
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    // A imagem precisa estar na pasta de quem salva, para ninguém apontar arquivos alheios.
    if (data.image && !data.image.startsWith(`${context.userId}/`))
      throw new Error("Imagem inválida.");
    const body = {
      name: data.name,
      image: data.image,
      data: JSON.parse(JSON.stringify(data.data)),
    };
    const query = data.id
      ? context.supabase
          .from("creatures")
          .update({ ...body, updated_at: new Date().toISOString() })
          .eq("id", data.id)
          .eq("owner_id", context.userId)
      : context.supabase.from("creatures").insert({ ...body, owner_id: context.userId });
    const { data: row, error } = await query.select("*").maybeSingle();
    check(error);
    if (!row) throw new Error("Criatura não encontrada.");
    return creatureRow(row);
  });
export const deleteCreature = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("creatures")
      .delete()
      .eq("id", data.id)
      .eq("owner_id", context.userId);
    check(error);
    return { ok: true };
  });
export const listConditions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("conditions")
      .select("*")
      .order("name")
      .limit(1000);
    check(error);
    return [...officialConditions, ...(data ?? []).map(conditionRow)].sort((a, b) =>
      a.name.localeCompare(b.name, "pt-BR"),
    );
  });
/** Salva a condição; editar a de outra pessoa cria uma cópia sua, sem mexer na original. */
export const saveCondition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    conditionInputSchema.extend({ id: z.string().max(80).optional() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const body = {
      name: data.name,
      description: data.description,
      effects: JSON.parse(JSON.stringify(data.effects)),
    };
    let original: { owner_id: string; id: string } | null = null;
    if (data.id && !officialCondition(data.id)) {
      const { data: found, error } = await context.supabase
        .from("conditions")
        .select("id,owner_id")
        .eq("id", data.id)
        .maybeSingle();
      check(error);
      original = found;
    }
    const query =
      original && original.owner_id === context.userId
        ? context.supabase
            .from("conditions")
            .update({ ...body, updated_at: new Date().toISOString() })
            .eq("id", original.id)
        : context.supabase.from("conditions").insert({
            ...body,
            owner_id: context.userId,
            source_id: original?.id ?? null,
          });
    const { data: row, error } = await query.select("*").maybeSingle();
    check(error);
    if (!row) throw new Error("Não foi possível salvar a condição.");
    return conditionRow(row);
  });
export const deleteCondition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("conditions")
      .delete()
      .eq("id", data.id)
      .eq("owner_id", context.userId);
    check(error);
    return { ok: true };
  });
/** Condições aplicadas na campanha (mestre) ou nos agentes dela (jogadores). */
export const campaignConditions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ campaign_id: z.uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    await campaignFor(context.supabase, context.userId, data.campaign_id);
    const { data: rows, error } = await (
      await admin()
    )
      .from("applied_conditions")
      .select("*")
      .eq("campaign_id", data.campaign_id)
      .order("created_at")
      .limit(500);
    check(error);
    return (rows ?? []) as unknown as AppliedCondition[];
  });
export const applyCondition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        campaign_id: z.uuid(),
        character_id: z.uuid().optional(),
        combatant_id: z.uuid().optional(),
        condition_id: z.string().min(1).max(80),
        duration_rounds: z.number().int().min(1).max(999).nullable(),
        note: z.string().max(300).default(""),
      })
      .refine((x) => x.character_id || x.combatant_id)
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    await requireMaster(context.supabase, context.userId, data.campaign_id);
    let parsed = officialCondition(data.condition_id);
    if (!parsed) {
      const { data: condition, error } = await context.supabase
        .from("conditions")
        .select("*")
        .eq("id", data.condition_id)
        .maybeSingle();
      check(error);
      if (!condition) throw new Error("Condição não encontrada.");
      parsed = conditionRow(condition);
    }
    if (data.character_id) {
      const { data: ch } = await context.supabase
        .from("characters")
        .select("id")
        .eq("id", data.character_id)
        .eq("campaign_id", data.campaign_id)
        .maybeSingle();
      if (!ch) throw new Error("Este agente não está na campanha.");
    }
    const { data: combat } = await context.supabase
      .from("combats")
      .select("round")
      .eq("campaign_id", data.campaign_id)
      .eq("active", true)
      .maybeSingle();
    const { data: row, error: insertError } = await context.supabase
      .from("applied_conditions")
      .insert({
        campaign_id: data.campaign_id,
        character_id: data.character_id ?? null,
        combatant_id: data.combatant_id ?? null,
        condition_key: parsed.id,
        snapshot: JSON.parse(
          JSON.stringify({
            name: parsed.name,
            description: parsed.description,
            effects: parsed.effects,
          }),
        ),
        duration_rounds: data.duration_rounds,
        applied_round: combat?.round ?? null,
        note: data.note,
        applied_by: context.userId,
      })
      .select("*")
      .single();
    check(insertError);
    return row as unknown as AppliedCondition;
  });
export const removeCondition = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => id.parse(input))
  .handler(async ({ context, data }) => {
    // A RLS só deixa o mestre da campanha apagar.
    const { data: rows, error } = await context.supabase
      .from("applied_conditions")
      .delete()
      .eq("id", data.id)
      .select("id");
    check(error);
    if (!rows?.length) throw new Error("Só o mestre pode remover condições.");
    return { ok: true };
  });
/** Combate ativo da campanha. Os jogadores recebem só nomes e ordem: sem PV nem ficha das criaturas. */
export const getCombat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ campaign_id: z.uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const campaign = await campaignFor(context.supabase, context.userId, data.campaign_id);
    const db = await admin();
    const { data: combat, error } = await db
      .from("combats")
      .select("id,campaign_id,round,turn_index,active")
      .eq("campaign_id", data.campaign_id)
      .eq("active", true)
      .maybeSingle();
    check(error);
    if (!combat) return { combat: null, combatants: [] as Combatant[] };
    const { data: rows, error: rowsError } = await db
      .from("combatants")
      .select("*")
      .eq("combat_id", combat.id)
      .order("position")
      .limit(200);
    check(rowsError);
    const combatants: Combatant[] = (rows ?? []).map((row) => {
      const hidden = !campaign.isMaster && row.kind === "creature";
      return {
        id: row.id,
        combat_id: row.combat_id,
        kind: row.kind === "creature" ? "creature" : "character",
        character_id: row.character_id,
        creature_id: campaign.isMaster ? row.creature_id : null,
        name: row.name,
        initiative: row.initiative,
        position: row.position,
        life_current: hidden ? null : row.life_current,
        life_max: hidden ? null : row.life_max,
        data:
          campaign.isMaster && row.kind === "creature"
            ? creatureDataSchema.parse(row.data ?? {})
            : null,
      };
    });
    return { combat: combat as Combat, combatants };
  });
/** Reordena pela iniciativa, mantendo o turno de quem estava agindo. */
async function reorder(supabase: Db, combat: { id: string; turn_index: number }) {
  const { data: rows, error } = await supabase
    .from("combatants")
    .select("id,initiative,position")
    .eq("combat_id", combat.id)
    .order("position");
  check(error);
  const list = rows ?? [];
  const current = list[combat.turn_index]?.id;
  const sorted = [...list].sort((a, b) => b.initiative - a.initiative || a.position - b.position);
  await Promise.all(
    sorted.map((row, index) =>
      row.position === index
        ? null
        : supabase.from("combatants").update({ position: index }).eq("id", row.id),
    ),
  );
  const turn = Math.max(
    0,
    sorted.findIndex((row) => row.id === current),
  );
  await supabase
    .from("combats")
    .update({ turn_index: turn, updated_at: new Date().toISOString() })
    .eq("id", combat.id);
}
const combatAction = z.discriminatedUnion("type", [
  z.object({ type: z.literal("start") }),
  z.object({ type: z.literal("end") }),
  z.object({ type: z.literal("addAgents"), character_ids: z.array(z.uuid()).max(50) }),
  z.object({
    type: z.literal("addCreature"),
    creature_id: z.uuid(),
    count: z.number().int().min(1).max(20),
  }),
  z.object({
    type: z.literal("initiative"),
    values: z
      .array(z.object({ id: z.uuid(), initiative: z.number().int().min(-99).max(999) }))
      .max(200),
  }),
  z.object({ type: z.literal("next") }),
  z.object({ type: z.literal("previous") }),
  z.object({
    type: z.literal("life"),
    combatant_id: z.uuid(),
    delta: z.number().int().min(-99999).max(99999),
  }),
  z.object({ type: z.literal("remove"), combatant_id: z.uuid() }),
]);
export type CombatAction = z.infer<typeof combatAction>;
export const updateCombat = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ campaign_id: z.uuid(), action: combatAction }).parse(input))
  .handler(async ({ context, data }) => {
    await requireMaster(context.supabase, context.userId, data.campaign_id);
    const supabase = context.supabase;
    const action = data.action;
    const { data: combat, error } = await supabase
      .from("combats")
      .select("*")
      .eq("campaign_id", data.campaign_id)
      .eq("active", true)
      .maybeSingle();
    check(error);
    if (action.type === "start") {
      if (combat) return { ok: true };
      const { error: startError } = await supabase
        .from("combats")
        .insert({ campaign_id: data.campaign_id });
      check(startError);
      return { ok: true };
    }
    if (!combat) throw new Error("Nenhum combate em andamento.");
    const now = new Date().toISOString();
    const { count } = await supabase
      .from("combatants")
      .select("id", { count: "exact", head: true })
      .eq("combat_id", combat.id);
    const total = count ?? 0;
    switch (action.type) {
      case "end": {
        // Condições das criaturas e as com duração em rodadas acabam junto com o combate.
        const { data: members } = await supabase
          .from("combatants")
          .select("id")
          .eq("combat_id", combat.id);
        const memberIds = (members ?? []).map((row) => row.id);
        if (memberIds.length)
          await supabase.from("applied_conditions").delete().in("combatant_id", memberIds);
        await supabase
          .from("applied_conditions")
          .delete()
          .eq("campaign_id", data.campaign_id)
          .not("duration_rounds", "is", null);
        const { error: endError } = await supabase
          .from("combats")
          .update({ active: false, updated_at: now })
          .eq("id", combat.id);
        check(endError);
        break;
      }
      case "addAgents": {
        const { data: existing } = await supabase
          .from("combatants")
          .select("character_id")
          .eq("combat_id", combat.id)
          .eq("kind", "character");
        const present = new Set((existing ?? []).map((row) => row.character_id));
        const { data: chars, error: charsError } = await supabase
          .from("characters")
          .select("id,name")
          .eq("campaign_id", data.campaign_id)
          .in("id", action.character_ids);
        check(charsError);
        const rows = (chars ?? [])
          .filter((ch) => !present.has(ch.id))
          .map((ch, index) => ({
            combat_id: combat.id,
            kind: "character",
            character_id: ch.id,
            name: ch.name,
            position: total + index,
          }));
        if (rows.length) check((await supabase.from("combatants").insert(rows)).error);
        break;
      }
      case "addCreature": {
        const { data: creature, error: creatureError } = await supabase
          .from("creatures")
          .select("*")
          .eq("id", action.creature_id)
          .eq("owner_id", context.userId)
          .maybeSingle();
        check(creatureError);
        if (!creature) throw new Error("Criatura não encontrada.");
        const parsed = creatureRow(creature);
        const { data: same } = await supabase
          .from("combatants")
          .select("id")
          .eq("combat_id", combat.id)
          .eq("creature_id", creature.id);
        const already = same?.length ?? 0;
        const numbered = already + action.count > 1;
        const rows = Array.from({ length: action.count }, (_, index) => ({
          combat_id: combat.id,
          kind: "creature",
          creature_id: creature.id,
          name: numbered ? `${parsed.name} ${already + index + 1}` : parsed.name,
          position: total + index,
          life_current: parsed.data.life,
          life_max: parsed.data.life,
          data: JSON.parse(JSON.stringify(parsed.data)),
        }));
        check((await supabase.from("combatants").insert(rows)).error);
        break;
      }
      case "initiative": {
        await Promise.all(
          action.values.map((entry) =>
            supabase
              .from("combatants")
              .update({ initiative: entry.initiative })
              .eq("id", entry.id)
              .eq("combat_id", combat.id),
          ),
        );
        await reorder(supabase, combat);
        break;
      }
      case "next":
      case "previous": {
        if (total === 0) break;
        let turn = combat.turn_index + (action.type === "next" ? 1 : -1);
        let round = combat.round;
        if (turn >= total) {
          turn = 0;
          round += 1;
        } else if (turn < 0) {
          turn = round > 1 ? total - 1 : 0;
          round = Math.max(1, round - 1);
        }
        check(
          (
            await supabase
              .from("combats")
              .update({ turn_index: turn, round, updated_at: now })
              .eq("id", combat.id)
          ).error,
        );
        if (round > combat.round) {
          // Condições com duração vencida saem sozinhas na virada da rodada.
          const { data: timed } = await supabase
            .from("applied_conditions")
            .select("id,duration_rounds,applied_round")
            .eq("campaign_id", data.campaign_id)
            .not("duration_rounds", "is", null);
          const expired = (timed ?? [])
            .filter(
              (row) =>
                row.duration_rounds !== null &&
                round - (row.applied_round ?? combat.round) >= row.duration_rounds,
            )
            .map((row) => row.id);
          if (expired.length) await supabase.from("applied_conditions").delete().in("id", expired);
        }
        break;
      }
      case "life": {
        const { data: row } = await supabase
          .from("combatants")
          .select("life_current,life_max")
          .eq("id", action.combatant_id)
          .eq("combat_id", combat.id)
          .maybeSingle();
        if (!row) throw new Error("Participante não encontrado.");
        const life = Math.max(0, Math.min(row.life_max, row.life_current + action.delta));
        check(
          (
            await supabase
              .from("combatants")
              .update({ life_current: life })
              .eq("id", action.combatant_id)
          ).error,
        );
        break;
      }
      case "remove": {
        const { data: rows } = await supabase
          .from("combatants")
          .select("id")
          .eq("combat_id", combat.id)
          .order("position");
        const index = (rows ?? []).findIndex((row) => row.id === action.combatant_id);
        check(
          (
            await supabase
              .from("combatants")
              .delete()
              .eq("id", action.combatant_id)
              .eq("combat_id", combat.id)
          ).error,
        );
        const remaining = (rows ?? []).filter((row) => row.id !== action.combatant_id);
        await Promise.all(
          remaining.map((row, position) =>
            supabase.from("combatants").update({ position }).eq("id", row.id),
          ),
        );
        const turn =
          index >= 0 && index < combat.turn_index ? combat.turn_index - 1 : combat.turn_index;
        await supabase
          .from("combats")
          .update({
            turn_index: Math.max(0, Math.min(turn, remaining.length - 1)),
            updated_at: now,
          })
          .eq("id", combat.id);
        break;
      }
    }
    return { ok: true };
  });

/**
 * Usa um consumível com efeito "ao usar" em você ou num agente da mesma campanha: desconta uma
 * unidade (e custos) do dono, rola a quantidade no servidor e aplica no alvo.
 */
export const useConsumable = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z
      .object({
        character_id: z.uuid(),
        item_id: z.string().min(1).max(200),
        target_id: z.uuid().optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const db = await admin();
    const targetId = data.target_id && data.target_id !== data.character_id ? data.target_id : null;
    let targetRow: { id: string; name: string; campaign_id: string | null } | null = null;
    if (targetId) {
      const [{ data: source }, { data: target }] = await Promise.all([
        db
          .from("characters")
          .select("id,campaign_id,owner_id")
          .eq("id", data.character_id)
          .maybeSingle(),
        db.from("characters").select("id,name,campaign_id").eq("id", targetId).maybeSingle(),
      ]);
      if (!source || source.owner_id !== context.userId) throw new Error("Ficha não encontrada.");
      if (!target || !source.campaign_id || target.campaign_id !== source.campaign_id)
        throw new Error("Só dá para usar em agentes da mesma campanha.");
      targetRow = target;
    }
    const state: { item: Item | null; amount: number } = { item: null, amount: 0 };
    const saved = await mutateSheet(data.character_id, (sheet, row) => {
      if (row.owner_id !== context.userId) throw new Error("Só o dono pode usar este item.");
      const item = sheet.items.find((entry) => entry.id === data.item_id);
      if (!item) throw new Error("Item não encontrado.");
      if (item.itemType === "consumable" && item.quantity < 1)
        throw new Error("Este consumível acabou.");
      const costs = itemCosts(item);
      if (!canPay(sheet, costs)) throw new Error("PV, sanidade ou PE insuficientes para este uso.");
      const amount =
        item.onUse.resource && item.onUse.amount.trim()
          ? /d/i.test(item.onUse.amount)
            ? Math.max(0, rollDice(item.onUse.amount.replace(/\s/g, "")).total)
            : Math.max(0, Math.round(Number(item.onUse.amount)) || 0)
          : 0;
      state.item = item;
      state.amount = amount;
      let next: Sheet = {
        ...sheet,
        items: sheet.items.map((entry) =>
          entry.id === item.id && entry.itemType === "consumable"
            ? { ...entry, quantity: Math.max(0, entry.quantity - 1) }
            : entry,
        ),
        resources: {
          life: { ...sheet.resources.life, current: sheet.resources.life.current - costs.life },
          sanity: {
            ...sheet.resources.sanity,
            current: sheet.resources.sanity.current - costs.sanity,
          },
          effort: {
            ...sheet.resources.effort,
            current: sheet.resources.effort.current - costs.effort,
          },
        },
        turnSpent: Math.min(999, sheet.turnSpent + costs.effort),
      };
      if (!targetRow) next = applyOnUse(next, item, amount);
      return next;
    });
    const used = state.item;
    if (!saved || !used) throw new Error("Ficha não encontrada.");
    let target = null;
    if (targetRow)
      target = await mutateSheet(targetRow.id, (sheet) => applyOnUse(sheet, used, state.amount));
    const names = { life: "PV", sanity: "SAN", effort: "PE" } as const;
    const gain =
      used.onUse.resource && state.amount
        ? ` (+${state.amount} ${names[used.onUse.resource]}${used.onUse.temporary ? " temp." : ""})`
        : "";
    const { error } = await db.from("item_uses").insert({
      owner_id: context.userId,
      character_id: saved.id,
      campaign_id: saved.campaign_id,
      character_name: saved.name,
      item_id: used.id,
      item_kind: used.kind,
      item_name: `${used.name}${targetRow ? ` → ${targetRow.name}` : ""}${gain}`,
      costs: itemCosts(used),
      quantity_used: used.itemType === "consumable" ? 1 : 0,
    });
    check(error);
    return { saved, target, amount: state.amount };
  });
