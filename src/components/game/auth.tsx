import { useEffect, useState } from "react";
import { useNavigate, Link } from "@tanstack/react-router";
import { LogIn, ArrowRight, LoaderCircle, Mail, Shield } from "lucide-react";
import { EclipseMark } from "./eclipse-mark";
import { Button } from "@/components/ui/button";
import { Field } from "./fields";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useSession } from "./session";
export function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const { user, ready } = useSession();
  const navigate = useNavigate();
  useEffect(() => {
    if (ready && user) void navigate({ to: "/personagens", replace: true });
  }, [user, ready, navigate]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setNotice(
          "Se este e-mail estiver cadastrado, você receberá um link para redefinir a senha.",
        );
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) setNotice("Confira seu e-mail e confirme a conta antes de entrar.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/personagens", replace: true });
      }
    } catch {
      setError(
        mode === "login"
          ? "Não foi possível entrar. Confira o e-mail e a senha."
          : "Não foi possível concluir. Confira os dados e tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
    } catch {
      setError("Não foi possível entrar por este serviço. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <div className="auth-heading">
        <EclipseMark size={56} strokeWidth={0.8} />
        <span className="eyebrow">ACESSO AO ARQUIVO</span>
        <h1>
          {mode === "signup"
            ? "Seu próximo capítulo."
            : mode === "forgot"
              ? "Recupere seu acesso."
              : "O arquivo espera por você."}
        </h1>
        <p>
          {mode === "signup"
            ? "Crie sua conta para guardar seus agentes."
            : "Seus personagens, protegidos de um lado. O desconhecido, do outro."}
        </p>
      </div>
      <form className="auth-form" onSubmit={submit}>
        {mode !== "forgot" && (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => void social("google")}
              disabled={busy}
            >
              <span className="google-letter">G</span>Continuar com Google
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void social("lovable")}
              disabled={busy}
            >
              <LogIn />
              Continuar com Lovable
            </Button>
            <div className="auth-divider">OU COM E-MAIL</div>
          </>
        )}
        <Field label="E-mail" value={email} type="email" onChange={setEmail} />
        {mode !== "forgot" && (
          <Field label="Senha" value={password} type="password" onChange={setPassword} />
        )}{" "}
        {mode === "signup" && (
          <p className="text-xs text-muted-foreground">Use pelo menos 8 caracteres.</p>
        )}
        {error && (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="text-sanity text-sm" role="status">
            <Mail className="inline mr-2" size={16} />
            {notice}
          </p>
        )}
        <Button
          type="submit"
          disabled={
            busy || !email || (mode !== "forgot" && password.length < (mode === "signup" ? 8 : 1))
          }
        >
          {busy ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
          {mode === "signup"
            ? "Criar conta"
            : mode === "forgot"
              ? "Enviar link"
              : "Entrar no arquivo"}
        </Button>
        <div className="auth-links">
          {mode === "login" ? (
            <>
              <Button
                variant="link"
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setNotice("");
                  setError("");
                }}
              >
                Esqueci minha senha
              </Button>
              <Button
                variant="link"
                type="button"
                onClick={() => {
                  setMode("signup");
                  setNotice("");
                  setError("");
                }}
              >
                Criar conta
              </Button>
            </>
          ) : (
            <Button
              variant="link"
              type="button"
              onClick={() => {
                setMode("login");
                setNotice("");
                setError("");
              }}
            >
              Voltar para entrar
            </Button>
          )}
        </div>
      </form>
      <div className="auth-security">
        <Shield size={14} />
        Fichas privadas. Campanhas opcionais.
      </div>
      <Link to="/" className="text-xs text-muted-foreground mt-6">
        ← Voltar aos agentes
      </Link>
    </main>
  );
}
export function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [valid, setValid] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const { recovery } = useSession();
  useEffect(() => {
    setValid(
      recovery || new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery",
    );
  }, [recovery]);
  return (
    <main className="auth-page">
      <div className="auth-heading">
        <EclipseMark size={50} />
        <h1>Nova senha.</h1>
      </div>
      {valid ? (
        <form
          className="auth-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = await supabase.auth.updateUser({ password });
            setNotice(
              error
                ? "Não foi possível redefinir a senha. Solicite um novo link."
                : "Senha redefinida. Você já pode acessar suas fichas.",
            );
            setBusy(false);
          }}
        >
          <Field label="Nova senha" type="password" value={password} onChange={setPassword} />
          <Field label="Confirmar nova senha" type="password" value={repeat} onChange={setRepeat} />
          <Button disabled={busy || password.length < 8 || password !== repeat} type="submit">
            Salvar senha
          </Button>
          {notice && <p role="status">{notice}</p>}
          <Button asChild variant="outline">
            <Link to="/personagens">Abrir agentes</Link>
          </Button>
        </form>
      ) : (
        <>
          <p className="text-muted-foreground max-w-md text-center">
            Abra o link de recuperação enviado ao seu e-mail. Se ele expirou, solicite outro.
          </p>
          <Button asChild className="mt-6">
            <Link to="/auth">Voltar ao acesso</Link>
          </Button>
        </>
      )}
    </main>
  );
}
