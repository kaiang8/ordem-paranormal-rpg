import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export function useGameRealtime(campaignId: string | null, userId: string | null) {
  const qc = useQueryClient();
  useEffect(() => {
    if (!campaignId && !userId) return;
    const topic = campaignId ? `campaign:${campaignId}` : `sheets:${userId}`;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let connected = false;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        void qc.invalidateQueries({
          queryKey: campaignId ? ["campaign", campaignId] : ["characters"],
        });
        void qc.invalidateQueries({ queryKey: ["rolls"] });
        void qc.invalidateQueries({ queryKey: ["itemUses"] });
        void qc.invalidateQueries({ queryKey: ["character"] });
        void qc.invalidateQueries({ queryKey: ["offers"] });
      }, 150);
    };
    const channel = supabase
      .channel(topic, { config: { private: true } })
      .on("broadcast", { event: "changed" }, refresh)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          if (connected) refresh();
          connected = true;
        }
      });
    const rolls = campaignId
      ? supabase
          .channel(`rolls-${campaignId}-${Math.random().toString(36).slice(2)}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "rolls",
              filter: `campaign_id=eq.${campaignId}`,
            },
            refresh,
          )
          .subscribe()
      : null;
    const itemUses = campaignId
      ? supabase
          .channel(`item-uses-${campaignId}-${Math.random().toString(36).slice(2)}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "item_uses",
              filter: `campaign_id=eq.${campaignId}`,
            },
            refresh,
          )
          .subscribe()
      : null;
    return () => {
      clearTimeout(timer);
      void supabase.removeChannel(channel);
      if (rolls) void supabase.removeChannel(rolls);
      if (itemUses) void supabase.removeChannel(itemUses);
    };
  }, [qc, campaignId, userId]);
}
