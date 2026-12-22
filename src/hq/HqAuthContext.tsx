import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, getToken, setToken } from "../lib/api";

export interface HqSession {
  member_name: string;
  is_exec: boolean;
  expires_at: string;
}

interface HqAuthValue {
  session: HqSession | null;
  loading: boolean;
  signIn: (name: string, code: string, masterCode?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const HqAuthContext = createContext<HqAuthValue>({
  session: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
  refresh: async () => {},
});

export function HqAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<HqSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setSession(null);
      setLoading(false);
      return;
    }
    try {
      const payload = await api<{ authenticated: boolean; member_name: string; is_exec: boolean; expires_at: string }>(
        "/auth/session",
      );
      if (payload.authenticated) {
        setSession({ member_name: payload.member_name, is_exec: payload.is_exec, expires_at: payload.expires_at });
      } else {
        setToken(null);
        setSession(null);
      }
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signIn = useCallback(async (name: string, code: string, masterCode = "") => {
    const payload = await api<{ token: string; member_name: string; is_exec: boolean; expires_at: string }>(
      "/auth/signin",
      {
        method: "POST",
        body: JSON.stringify({ name, code, master_code: masterCode }),
      },
    );
    setToken(payload.token);
    setSession({ member_name: payload.member_name, is_exec: payload.is_exec, expires_at: payload.expires_at });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api("/auth/signout", { method: "POST", body: "{}" });
    } catch {
      // The local session is cleared even if the server cannot be reached.
    }
    setToken(null);
    setSession(null);
  }, []);

  return (
    <HqAuthContext.Provider value={{ session, loading, signIn, signOut, refresh }}>
      {children}
    </HqAuthContext.Provider>
  );
}

export function useHqAuth() {
  return useContext(HqAuthContext);
}
