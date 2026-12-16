import { queryOptions } from "@tanstack/react-query";
import {
  listCharacters,
  getCharacter,
  listCampaigns,
  getCampaign,
  listRolls,
  listItemUses,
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
