import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
const SessionContext = createContext<{ user: User | null; ready: boolean; recovery: boolean }>({
  user: null,
  ready: false,
  recovery: false,
});
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const router = useRouter();
  const qc = useQueryClient();
  useEffect(() => {
    let active = true;
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery");
    void supabase.auth.getUser().then(({ data }) => {
      if (active) {
        setUser(data.user);
        setReady(true);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecovery(true);
        setUser(session?.user ?? null);
        setReady(true);
        return;
      }
      if (event === "INITIAL_SESSION") {
        setUser(session?.user ?? null);
        setReady(true);
        return;
      }
      if (!["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) return;
      setUser(session?.user ?? null);
      setReady(true);
      if (event === "SIGNED_OUT") {
        void qc.cancelQueries().then(() => qc.clear());
      }
      void router.invalidate();
      if (event !== "SIGNED_OUT") void qc.invalidateQueries();
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, qc]);
  return (
    <SessionContext.Provider value={{ user, ready, recovery }}>{children}</SessionContext.Provider>
  );
}
export function useSession() {
  return useContext(SessionContext);
}
