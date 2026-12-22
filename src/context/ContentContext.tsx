import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { fallbackContent, type PublicContent } from "../data/content";
import { API_BASE, HAS_API } from "../lib/config";

interface ContentContextValue {
  data: PublicContent;
  loading: boolean;
  live: boolean;
  reload: () => Promise<void>;
}

const ContentContext = createContext<ContentContextValue>({
  data: fallbackContent,
  loading: false,
  live: false,
  reload: async () => {},
});

export function ContentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PublicContent>(fallbackContent);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);

  const reload = useCallback(async () => {
    if (!HAS_API) {
      // Static build (GitHub Pages): use the content bundled at build time.
      setLive(false);
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${API_BASE}/content`, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("No API");
      const payload = (await response.json()) as PublicContent;
      setData(payload);
      setLive(true);
    } catch {
      // No API reachable: keep the bundled content.
      setLive(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return (
    <ContentContext.Provider value={{ data, loading, live, reload }}>{children}</ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
