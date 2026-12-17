import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
/** Gera links temporários para várias imagens privadas de uma vez. */
export function useSignedUrls(paths: string[]) {
  const key = [...new Set(paths.filter(Boolean))].sort().join("|");
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => {
    let active = true;
    const list = key ? key.split("|") : [];
    if (list.length === 0) {
      setUrls({});
      return;
    }
    void supabase.storage
      .from("portraits")
      .createSignedUrls(list, 3600)
      .then(({ data }) => {
        if (!active) return;
        const next: Record<string, string> = {};
        for (const entry of data ?? [])
          if (entry.path && entry.signedUrl) next[entry.path] = entry.signedUrl;
        setUrls(next);
      });
    return () => {
      active = false;
    };
  }, [key]);
  return urls;
}
