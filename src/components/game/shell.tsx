import { Link, useNavigate, useLocation } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Users, Files, LogOut, ArrowUpRight, Radio } from "lucide-react";
import { EclipseMark } from "./eclipse-mark";
import { DiceProvider, DiceToggle } from "./dice-overlay";
import { Button } from "@/components/ui/button";
import { useSession } from "./session";
import { supabase } from "@/integrations/supabase/client";
export function Shell({ children }: { children: React.ReactNode }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const path = useLocation({ select: (s) => s.pathname });
  async function logout() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <DiceProvider>
      <div className="app-shell">
        <header className="app-header">
          <Link to="/" className="brand">
            <EclipseMark size={33} strokeWidth={1.3} />
            <span>
              ECLIPSE<span className="brand-caption">ARQUIVO PARANORMAL</span>
            </span>
          </Link>
          <nav className="main-nav">
            <Button
              asChild
              variant="ghost"
              className={path.includes("campanhas") ? "nav-item" : "nav-item active"}
            >
              <Link to={user ? "/personagens" : "/"}>
                <Files />
                Agentes
              </Link>
            </Button>
            <Button
              asChild
              variant="ghost"
              className={path.includes("campanhas") ? "nav-item active" : "nav-item"}
            >
              <Link to="/campanhas">
                <Users />
                Campanhas
              </Link>
            </Button>
          </nav>
          <div className="header-account">
            <DiceToggle compact />
            <span className="connection">
              <Radio size={13} />
              {user ? "CONECTADO" : "ARQUIVO PESSOAL"}
            </span>
            {user ? (
              <Button
                title="Sair da conta"
                aria-label="Sair da conta"
                variant="ghost"
                size="icon"
                onClick={logout}
              >
                <LogOut />
              </Button>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link to="/auth">
                  Entrar <ArrowUpRight />
                </Link>
              </Button>
            )}
          </div>
        </header>
        {children}
        <footer className="app-footer">
          <span>
            <EclipseMark size={15} /> ECLIPSE
          </span>
          <span>O outro lado está mais perto do que parece.</span>
          <span>ARQUIVO / 01</span>
        </footer>
      </div>
    </DiceProvider>
  );
}
