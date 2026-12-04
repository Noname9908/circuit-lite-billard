import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { checkIsAdminFn } from "@/lib/players.functions";

type AuthMode = "signin" | "signup" | "forgot";

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="size-4.5 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

export function AdminAuthGate({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const checkAdmin = useServerFn(checkIsAdminFn);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const syncUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      setUserId(data.user?.id ?? null);
      setUserEmail(data.user?.email ?? null);
      setAuthReady(true);
    };
    void syncUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
      setUserEmail(session?.user?.email ?? null);
      setAuthReady(true);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const adminQuery = useQuery({
    queryKey: ["admin-role", userId],
    queryFn: () => checkAdmin(),
    enabled: Boolean(userId),
  });

  const handleOAuth = async (provider: "google" | "lovable") => {
    setErrorMessage(null);
    setInfoMessage(null);
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: window.location.origin,
    });
    setBusy(false);
    if (result.error) {
      setErrorMessage("Impossible de lancer la connexion pour le moment. Réessayez.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    const cleanedEmail = email.trim();
    if (!cleanedEmail) {
      setErrorMessage("Veuillez entrer votre adresse courriel.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanedEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) setErrorMessage(error.message);
        else setInfoMessage("Un lien de réinitialisation a été envoyé à votre adresse courriel.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanedEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) setErrorMessage(error.message);
        else if (!data.session) {
          setInfoMessage("Compte créé. Vérifiez votre boîte courriel pour confirmer votre adresse.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanedEmail, password });
        if (error) setErrorMessage("Courriel ou mot de passe invalide.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    queryClient.removeQueries({ queryKey: ["admin-role"] });
  };

  if (!authReady || (userId && adminQuery.isLoading)) {
    return (
      <div className="card-panel rounded-2xl p-6 text-center text-sm text-muted-foreground">
        Vérification de votre accès administrateur...
      </div>
    );
  }

  if (!userId) {
    return (
      <section className="card-panel space-y-4 rounded-2xl p-5" aria-labelledby="admin-login-heading">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-gold/15 text-gold">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="admin-login-heading" className="font-display text-2xl leading-none font-bold uppercase">
              Connexion Admin
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Connectez-vous avec un compte autorisé pour gérer le registre officiel.
            </p>
          </div>
        </div>

        <div className="grid gap-2.5">
          <Button
            type="button"
            disabled={busy}
            onClick={() => handleOAuth("google")}
            className="google-signin-btn h-11 w-full justify-center gap-2.5 rounded-xl px-3 text-sm font-medium hover:opacity-90"
          >
            <GoogleLogo />
            <span>Continuer avec Google</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => handleOAuth("lovable")}
            className="h-11 w-full justify-center gap-2.5 rounded-xl px-3 text-sm font-medium"
          >
            <LovableMark className="size-4.5" />
            <span>Continuer avec Lovable</span>
          </Button>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground uppercase">
          <span className="h-px flex-1 bg-border" />
          <span>ou par courriel</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1">
            <label htmlFor="admin-email" className="text-xs font-medium text-muted-foreground">
              Courriel
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="organisateur@exemple.ca"
              className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {mode !== "forgot" && (
            <div className="space-y-1">
              <label htmlFor="admin-password" className="text-xs font-medium text-muted-foreground">
                Mot de passe
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-10 w-full rounded-xl border border-border bg-input px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          )}

          {errorMessage && (
            <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              {errorMessage}
            </p>
          )}
          {infoMessage && (
            <p role="status" className="rounded-xl border border-primary/40 bg-primary/10 px-3 py-2 text-xs text-primary">
              {infoMessage}
            </p>
          )}

          <Button type="submit" disabled={busy} className="h-10 w-full rounded-xl font-semibold">
            {mode === "signin"
              ? "Se connecter"
              : mode === "signup"
                ? "Créer un compte"
                : "Envoyer le lien de réinitialisation"}
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          {mode === "signin" ? (
            <>
              <button type="button" onClick={() => setMode("signup")} className="underline hover:text-foreground">
                Créer un compte
              </button>
              <button type="button" onClick={() => setMode("forgot")} className="underline hover:text-foreground">
                Mot de passe oublié ?
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setMode("signin")} className="underline hover:text-foreground">
              Retour à la connexion
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!adminQuery.data?.isAdmin) {
    return (
      <section className="card-panel space-y-3 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden="true" />
          <div className="min-w-0 space-y-1">
            <h2 className="font-display text-2xl leading-none font-bold uppercase">
              Autorisation requise
            </h2>
            <p className="text-sm text-muted-foreground">
              Vous êtes connecté avec <span className="font-medium text-foreground">{userEmail}</span>, mais ce compte n&apos;a pas encore le rôle Administrateur.
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" onClick={handleSignOut} className="rounded-xl">
          <LogOut className="size-4" aria-hidden="true" />
          <span>Se déconnecter</span>
        </Button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs">
        <span className="truncate font-medium text-primary">Admin connecté : {userEmail}</span>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-foreground transition-colors hover:bg-secondary"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          <span>Déconnexion</span>
        </button>
      </div>
      {children}
    </div>
  );
}