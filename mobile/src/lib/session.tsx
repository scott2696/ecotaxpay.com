import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, onAuthProblem, setApiToken } from "./api";
import { clearFiles } from "./files";
import { refreshPush, unregisterPush } from "./push";
import { forgetData, queryClient, useApi } from "./query";
import { dropSecret, getSecret, setSecret } from "./secure";
import type { Me } from "./types";

const KEY = "etp_session";

type Session = {
  status: "loading" | "out" | "in";
  me: Me | undefined;
  /** The login stopped working (password changed elsewhere, or expired). */
  expired: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** A new session from the server, e.g. after changing the password. */
  replace: (token: string) => Promise<void>;
  recheck: () => Promise<unknown>;
  offline: boolean;
};
const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    clearFiles();
    void getSecret(KEY).then((saved) => {
      setApiToken(saved);
      setToken(saved);
      if (saved) void refreshPush();
    });
  }, []);

  const replace = useCallback(async (value: string) => {
    await setSecret(KEY, value);
    setApiToken(value);
    setToken(value);
  }, []);

  const leave = useCallback(async () => {
    setApiToken(null);
    await dropSecret(KEY);
    clearFiles();
    await forgetData();
    setToken(null);
  }, []);

  useEffect(() => {
    let checking = false;
    onAuthProblem((code) => {
      // "closed" (or an address that only says "log in"): ask who we are. That answers 401 only when the login itself is gone.
      if (code === "closed") return void queryClient.invalidateQueries({ queryKey: ["me"] });
      if (checking) return;
      checking = true;
      void api("/api/mobile/v1/me")
        .catch((e) => {
          if (e?.status !== 401) return;
          setExpired(true);
          return unregisterPush().then(leave);
        })
        .finally(() => { checking = false; });
    });
    return () => onAuthProblem(() => undefined);
  }, [leave]);

  const { data: me, refetch, error } = useApi<Me>(["me"], "/api/mobile/v1/me", { enabled: !!token });
  useEffect(() => {
    if (me?.token && me.token !== token) void replace(me.token);
  }, [me?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo<Session>(() => ({
    status: token === undefined ? "loading" : token ? "in" : "out",
    me: token ? me : undefined,
    expired,
    offline: !!error,
    signIn: async (email, password) => {
      const { token: fresh } = await api<{ token: string }>("/api/mobile/v1/session", { method: "POST", body: { email, password } });
      await forgetData();
      setExpired(false);
      await replace(fresh);
      void refreshPush();
    },
    signOut: async () => {
      await unregisterPush();
      setExpired(false);
      await leave();
    },
    replace,
    recheck: refetch,
  }), [token, me, expired, error, replace, leave, refetch]);
  return <Ctx value={value}>{children}</Ctx>;
}

export function useSession(): Session {
  const v = use(Ctx);
  if (!v) throw new Error("SessionProvider missing");
  return v;
}
/** For screens behind the login, where the host is always known. */
export function useMe(): Me {
  const { me } = useSession();
  if (!me) throw new Error("Not logged in");
  return me;
}
