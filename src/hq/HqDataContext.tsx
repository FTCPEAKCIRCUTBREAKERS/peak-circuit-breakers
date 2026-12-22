import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ApiError, api, fileToDataUrl } from "../lib/api";
import { useContent } from "../context/ContentContext";
import type { PublicContent } from "../data/content";
import { useHqAuth } from "./HqAuthContext";

export type Row = Record<string, any>;

export interface HqData {
  tasks: Row[];
  meetings: Row[];
  attendance: Row[];
  events: Row[];
  match_results: Row[];
  build_log: Row[];
  programs: Row[];
  members: Row[];
  seasons: Row[];
  robot_specs: Row[];
  subsystems: Row[];
  awards: Row[];
  tags: Row[];
  site_settings: Row[];
  journal_posts: Row[];
  judge_qa: Row[];
  media_items: Row[];
  outreach_events: Row[];
  alumni: Row[];
  parts_inventory: Row[];
  scouting_teams: Row[];
  budget_entries: Row[];
  alliance_codes: Row[];
  alliance_submissions: Row[];
  public: PublicContent;
  [key: string]: any;
}

interface Notice {
  message: string;
  tone: "success" | "error";
}

interface HqDataValue {
  data: HqData | null;
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  createRow: (table: string, payload: Row) => Promise<Row>;
  updateRow: (table: string, id: string, patch: Row) => Promise<Row>;
  deleteRow: (table: string, id: string) => Promise<void>;
  saveSetting: (id: string, value: Record<string, any>) => Promise<void>;
  setAttendance: (meetingId: string, memberId: string, present: boolean) => Promise<void>;
  uploadImage: (file: File, folder: string) => Promise<string>;
  notify: (message: string, tone?: "success" | "error") => void;
}

const HqDataContext = createContext<HqDataValue | null>(null);

export function HqDataProvider({ children }: { children?: ReactNode }) {
  const { session, signOut } = useHqAuth();
  const { reload: reloadPublic } = useContent();
  const [data, setData] = useState<HqData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  const notify = useCallback((message: string, tone: "success" | "error" = "success") => {
    setNotice({ message, tone });
    window.setTimeout(() => {
      setNotice((current) => (current?.message === message ? null : current));
    }, 3200);
  }, []);

  const reload = useCallback(async () => {
    if (!session) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const payload = await api<HqData>("/hq/data");
      setData(payload);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) await signOut();
      setError(err instanceof Error ? err.message : "Could not load Team HQ data.");
    } finally {
      setLoading(false);
    }
  }, [session, signOut]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const guard = useCallback(
    async <T,>(action: () => Promise<T>): Promise<T> => {
      try {
        return await action();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) await signOut();
        notify(err instanceof Error ? err.message : "Something went wrong.", "error");
        throw err;
      }
    },
    [notify, signOut],
  );

  const createRow = useCallback(
    (table: string, payload: Row) =>
      guard(async () => {
        const result = await api<{ data: Row }>(`/hq/${table}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setData((prev) => (prev ? { ...prev, [table]: [...(prev[table] || []), result.data] } : prev));
        void reloadPublic();
        notify("Saved");
        return result.data;
      }),
    [guard, notify, reloadPublic],
  );

  const updateRow = useCallback(
    (table: string, id: string, patch: Row) =>
      guard(async () => {
        const result = await api<{ data: Row }>(`/hq/${table}/${id}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        setData((prev) =>
          prev
            ? { ...prev, [table]: ((prev[table] as Row[]) || []).map((row: Row) => (row.id === id ? result.data : row)) }
            : prev,
        );
        void reloadPublic();
        notify("Saved");
        return result.data;
      }),
    [guard, notify, reloadPublic],
  );

  const deleteRow = useCallback(
    (table: string, id: string) =>
      guard(async () => {
        await api(`/hq/${table}/${id}`, { method: "DELETE" });
        setData((prev) => {
          if (!prev) return prev;
          const next = { ...prev, [table]: ((prev[table] as Row[]) || []).filter((row: Row) => row.id !== id) };
          if (table === "meetings") next.attendance = (prev.attendance || []).filter((row) => row.meeting_id !== id);
          if (table === "members") next.attendance = (prev.attendance || []).filter((row) => row.member_id !== id);
          return next;
        });
        void reloadPublic();
        notify("Deleted");
      }),
    [guard, notify, reloadPublic],
  );

  const saveSetting = useCallback(
    (id: string, value: Record<string, any>) =>
      guard(async () => {
        const result = await api<Row>(`/hq/site_settings/${id}`, {
          method: "PUT",
          body: JSON.stringify({ value }),
        });
        setData((prev) => {
          if (!prev) return prev;
          const exists = prev.site_settings.some((row) => row.id === id);
          return {
            ...prev,
            site_settings: exists
              ? prev.site_settings.map((row) => (row.id === id ? result : row))
              : [...prev.site_settings, result],
          };
        });
        void reloadPublic();
        notify("Saved");
      }),
    [guard, notify, reloadPublic],
  );

  const setAttendance = useCallback(
    (meetingId: string, memberId: string, present: boolean) =>
      guard(async () => {
        const result = await api<Row>("/hq/attendance", {
          method: "PUT",
          body: JSON.stringify({ meeting_id: meetingId, member_id: memberId, present }),
        });
        setData((prev) => {
          if (!prev) return prev;
          const exists = prev.attendance.some((row) => row.id === result.id);
          return {
            ...prev,
            attendance: exists ? prev.attendance.map((row) => (row.id === result.id ? result : row)) : [...prev.attendance, result],
          };
        });
      }),
    [guard],
  );

  const uploadImage = useCallback(
    (file: File, folder: string) =>
      guard(async () => {
        const dataUrl = await fileToDataUrl(file);
        const result = await api<{ url: string }>("/hq/upload", {
          method: "POST",
          body: JSON.stringify({ dataUrl, folder }),
        });
        return result.url;
      }),
    [guard],
  );

  return (
    <HqDataContext.Provider
      value={{
        data,
        loading,
        error,
        reload,
        createRow,
        updateRow,
        deleteRow,
        saveSetting,
        setAttendance,
        uploadImage,
        notify,
      }}
    >
      {children}
      {notice && (
        <div
          role="status"
          className={`animate-enter fixed bottom-5 left-1/2 z-[150] w-max max-w-[90vw] -translate-x-1/2 rounded-xl border px-4 py-2.5 text-sm shadow-2xl backdrop-blur-xl ${
            notice.tone === "error"
              ? "border-destructive/50 bg-destructive/90 text-white"
              : "border-primary/40 bg-card/95 text-foreground"
          }`}
        >
          {notice.message}
        </div>
      )}
    </HqDataContext.Provider>
  );
}

export function useHqData() {
  const ctx = useContext(HqDataContext);
  if (!ctx) throw new Error("useHqData must be used inside HqDataProvider");
  return ctx;
}
