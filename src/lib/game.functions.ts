import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import {
  applyAutomaticRules,
  sheetSchema,
  type Character,
  type Campaign,
  type GameRoll,
  type ItemUse,
} from "./game";
import { rollDice } from "./dice";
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
      .single();
    check(error);
    if (!row) throw new Error("Ficha não encontrada.");
    return character(row);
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
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const values = {
      name: data.name,
      sheet: JSON.parse(JSON.stringify(data.sheet)),
      campaign_id: data.campaign_id,
      updated_at: new Date().toISOString(),
    };
    const query = data.id
      ? context.supabase
          .from("characters")
          .update(values)
          .eq("id", data.id)
          .eq("owner_id", context.userId)
      : context.supabase.from("characters").insert({ ...values, owner_id: context.userId });
    const { data: row, error } = await query.select("*").single();
    check(error);
    if (!row) throw new Error("Ficha não encontrada.");
    return character(row);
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
      if (error.message.includes("EMPTY_CONSUMABLE"))
        throw new Error("Este consumível acabou.");
      if (error.message.includes("ITEM_NOT_USABLE"))
        throw new Error("Este item não pode ser usado.");
      throw new Error("Não foi possível usar este registro. Atualize a ficha e tente novamente.");
    }
    if (!row) throw new Error("Ficha não encontrada.");
    return character(row);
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
    return {
      campaign: campaign as Campaign,
      characters: (chars ?? []).map(character),
      isMaster: campaign.owner_id === context.userId,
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
