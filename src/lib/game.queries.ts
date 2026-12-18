import { queryOptions } from "@tanstack/react-query";
import {
  listCharacters,
  getCharacter,
  listCampaigns,
  getCampaign,
  listRolls,
  listItemUses,
  listCreatures,
  listConditions,
  campaignConditions,
  getCombat,
} from "./game.functions";
export const charactersQuery = () =>
  queryOptions({ queryKey: ["characters"], queryFn: () => listCharacters(), staleTime: 10000 });
export const characterQuery = (id: string) =>
  queryOptions({ queryKey: ["character", id], queryFn: () => getCharacter({ data: { id } }) });
export const campaignsQuery = () =>
  queryOptions({ queryKey: ["campaigns"], queryFn: () => listCampaigns(), staleTime: 10000 });
export const campaignQuery = (id: string) =>
  queryOptions({ queryKey: ["campaign", id], queryFn: () => getCampaign({ data: { id } }) });
export const rollsQuery = (scope: { character_id?: string; campaign_id?: string }) =>
  queryOptions({ queryKey: ["rolls", scope], queryFn: () => listRolls({ data: scope }) });
export const itemUsesQuery = (scope: { character_id?: string; campaign_id?: string }) =>
  queryOptions({ queryKey: ["itemUses", scope], queryFn: () => listItemUses({ data: scope }) });
export const creaturesQuery = () =>
  queryOptions({ queryKey: ["creatures"], queryFn: () => listCreatures(), staleTime: 30000 });
export const conditionsQuery = () =>
  queryOptions({ queryKey: ["conditions"], queryFn: () => listConditions(), staleTime: 30000 });
export const appliedConditionsQuery = (campaignId: string) =>
  queryOptions({
    queryKey: ["applied-conditions", campaignId],
    queryFn: () => campaignConditions({ data: { campaign_id: campaignId } }),
  });
export const combatQuery = (campaignId: string) =>
  queryOptions({
    queryKey: ["combat", campaignId],
    queryFn: () => getCombat({ data: { campaign_id: campaignId } }),
  });
