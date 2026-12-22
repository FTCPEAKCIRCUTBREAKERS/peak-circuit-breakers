import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CalendarPlus, Flag, MapPin, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { useHqAuth } from "../HqAuthContext";
import { useHqData, type Row } from "../HqDataContext";
import { Checkbox, EmptyState, Field, HqButton, HqCard, HqHeader, Modal, TagBadge, TagPicker } from "../ui";
import { formatDate, formatDateTime, toLocalInput } from "../../lib/utils";
import { CrudPage, RowButtons } from "./CrudPage";

const statusMeta: Record<string, { label: string; header: string }> = {
  todo: { label: "To Do", header: "text-primary" },
  doing: { label: "In Progress", header: "text-primary" },
  done: { label: "Done", header: "text-muted-foreground" },
};

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------
export function TasksEditPage() {
  const { data, createRow, updateRow, deleteRow } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  if (!data) return null;
  const tags = data.tags || [];
  const members = [...data.members].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  const tagMap = new Map(tags.map((tag) => [tag.id, tag]));
  const memberMap = new Map(members.map((member) => [member.id, member]));

  function openNew() {
    setForm({ title: "", description: "", status: "todo", assignee_id: "", tag_ids: [], due_date: "" });
    setOpen(true);
  }

  function openEdit(task: Row) {
    setForm({
      ...task,
      assignee_id: task.assignee_id || "",
      tag_ids: task.tag_ids || [],
      due_date: task.due_date || "",
      description: task.description || "",
    });
    setOpen(true);
  }

  async function save() {
    if (!String(form.title || "").trim()) return;
    const payload = {
      title: form.title.trim(),
      description: form.description || "",
      status: form.status || "todo",
      assignee_id: form.assignee_id || null,
      tag_ids: form.tag_ids || [],
      due_date: form.due_date || null,
    };
    try {
      if (form.id) await updateRow("tasks", form.id, payload);
      else await createRow("tasks", payload);
      setOpen(false);
    } catch {
      // Keep the modal open.
    }
  }

  async function remove(task: Row) {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await deleteRow("tasks", task.id);
    } catch {
      // Toast shown by provider.
    }
  }

  async function changeStatus(task: Row, status: string) {
    try {
      await updateRow("tasks", task.id, { status });
    } catch {
      // Toast shown.
    }
  }

  return (
    <>
      <HqHeader
        title="Tasks"
        subtitle="Assign, tag, and track everything the team needs to get done."
        actions={
          <HqButton onClick={openNew}>
            <Plus size={15} aria-hidden="true" /> New Task
          </HqButton>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {(["todo", "doing", "done"] as const).map((status) => {
          const tasks = data.tasks.filter((task) => (task.status || "todo") === status);
          return (
            <HqCard key={status} className="p-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <h2 className={`font-display text-xs font-bold uppercase tracking-[0.15em] ${statusMeta[status].header}`}>
                  {statusMeta[status].label}
                </h2>
                <span className="font-display text-xs text-muted-foreground">{tasks.length}</span>
              </div>
              <div className="space-y-3">
                {tasks.length === 0 && (
                  <div className="rounded-xl border border-dashed border-border/50 px-4 py-8 text-center text-xs text-muted-foreground">
                    No tasks here.
                  </div>
                )}
                {tasks.map((task) => {
                  const assignee = task.assignee_id ? memberMap.get(task.assignee_id) : null;
                  return (
                    <div key={task.id} className="rounded-xl border border-border/50 bg-background/50 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="min-w-0 break-words font-display text-sm font-bold text-foreground">{task.title}</h3>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(task)}
                            aria-label="Edit task"
                            className="rounded-md p-1 text-muted-foreground transition hover:text-primary"
                          >
                            <Pencil size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void remove(task)}
                            aria-label="Delete task"
                            className="rounded-md p-1 text-muted-foreground transition hover:text-destructive"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      {task.description && (
                        <p className="mt-1.5 whitespace-pre-line break-words text-xs leading-relaxed text-muted-foreground">
                          {task.description}
                        </p>
                      )}
                      {(task.tag_ids || []).length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {(task.tag_ids || []).map((id: string) => {
                            const tag = tagMap.get(id);
                            return tag ? <TagBadge key={id} tag={tag} /> : null;
                          })}
                        </div>
                      )}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="truncate text-[11px] text-muted-foreground">
                          {assignee ? assignee.name : "—"}
                          {task.due_date ? ` · ${formatDate(task.due_date)}` : ""}
                        </span>
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status || "todo"}
                          onChange={(event) => void changeStatus(task, event.target.value)}
                          className="hq-input w-auto min-w-[122px] py-1 text-xs"
                        >
                          <option value="todo">To Do</option>
                          <option value="doing">In Progress</option>
                          <option value="done">Done</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </HqCard>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit Task" : "New Task"}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <input
              className="hq-input"
              value={form.title || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
              placeholder="What needs to get done?"
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={4}
              value={form.description || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </Field>
          <Field label="Status">
            <select
              className="hq-input"
              value={form.status || "todo"}
              onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))}
            >
              <option value="todo">To Do</option>
              <option value="doing">In Progress</option>
              <option value="done">Done</option>
            </select>
          </Field>
          <Field label="Assignee">
            <select
              className="hq-input"
              value={form.assignee_id || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, assignee_id: event.target.value }))}
            >
              <option value="">Unassigned</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Due date">
            <input
              type="date"
              className="hq-input"
              value={form.due_date || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, due_date: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <span className="hq-label">Tags</span>
            <TagPicker
              tags={tags}
              value={form.tag_ids || []}
              onChange={(next) => setForm((prev) => ({ ...prev, tag_ids: next }))}
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void save()} disabled={!String(form.title || "").trim()}>
            Save
          </HqButton>
        </div>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------------------
export function MeetingsEditPage() {
  const { session } = useHqAuth();
  const { data, createRow, updateRow, deleteRow, setAttendance } = useHqData();
  const [searchParams, setSearchParams] = useSearchParams();
  const sortedMeetings = useMemo(
    () =>
      [...(data?.meetings || [])].sort(
        (a, b) =>
          String(b.created_at || "").localeCompare(String(a.created_at || "")) ||
          String(b.meeting_date || "").localeCompare(String(a.meeting_date || "")),
      ),
    [data],
  );
  const openParam = searchParams.get("open");
  const [selectedId, setSelectedId] = useState<string | null>(openParam);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [present, setPresent] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [starting, setStarting] = useState(false);

  const selected = sortedMeetings.find((meeting) => meeting.id === selectedId) || sortedMeetings[0];

  useEffect(() => {
    if (openParam && sortedMeetings.some((meeting) => meeting.id === openParam)) {
      setSelectedId(openParam);
    }
  }, [openParam, sortedMeetings]);

  useEffect(() => {
    if (selected && selected.id !== selectedId) setSelectedId(selected.id);
  }, [selected, selectedId]);

  useEffect(() => {
    if (!selected || !data) return;
    setTitle(selected.title || "");
    setNotes(selected.notes || "");
    setTagIds(selected.tag_ids || []);
    const map: Record<string, boolean> = {};
    for (const row of data.attendance.filter((item) => item.meeting_id === selected.id)) {
      map[row.member_id] = Boolean(row.present);
    }
    setPresent(map);
  }, [selected?.id, data]);

  if (!data || !selected) return null;

  const tags = data.tags || [];
  const attendanceMembers = [...data.members]
    .filter((member) => !member.is_mentor && member.is_active !== false)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));

  function selectMeeting(id: string) {
    setSelectedId(id);
    setSearchParams({ open: id }, { replace: true });
  }

  async function startMeeting() {
    setStarting(true);
    try {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      const meetingDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const meetingTitle = `Meeting ${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const row = await createRow("meetings", {
        meeting_date: meetingDate,
        title: meetingTitle,
        notes: "",
        tag_ids: [],
        created_by: session?.member_name || "Team HQ",
      });
      selectMeeting(row.id);
    } catch {
      // Toast shown by provider.
    } finally {
      setStarting(false);
    }
  }

  async function saveNotes() {
    setSaving(true);
    try {
      await updateRow("meetings", selected.id, { title, notes, tag_ids: tagIds });
      await Promise.all(
        attendanceMembers.map((member) => setAttendance(selected.id, member.id, Boolean(present[member.id]))),
      );
    } catch {
      // Toast shown.
    } finally {
      setSaving(false);
    }
  }

  async function removeMeeting() {
    if (!window.confirm(`Delete "${selected.title}" and its attendance?`)) return;
    try {
      await deleteRow("meetings", selected.id);
      setSelectedId(null);
      setSearchParams({}, { replace: true });
    } catch {
      // Toast shown.
    }
  }

  return (
    <>
      <HqHeader
        title="Meeting Journal"
        subtitle="Notes, tags, and attendance for every session."
        actions={
          <HqButton onClick={() => void startMeeting()} disabled={starting}>
            <Plus size={15} aria-hidden="true" /> {starting ? "Starting..." : "Start Meeting"}
          </HqButton>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">
        <HqCard className="h-fit p-3 lg:sticky lg:top-6">
          <div className="hq-scroll max-h-[62vh] space-y-1 overflow-y-auto pr-1 lg:max-h-[75vh]">
            {sortedMeetings.map((meeting) => {
              const active = meeting.id === selected.id;
              return (
                <button
                  key={meeting.id}
                  type="button"
                  onClick={() => selectMeeting(meeting.id)}
                  className={`block w-full rounded-xl px-3.5 py-2.5 text-left transition ${
                    active ? "bg-primary/15" : "hover:bg-secondary/50"
                  }`}
                >
                  <span className={`block text-sm font-semibold ${active ? "text-primary" : "text-foreground"}`}>
                    {meeting.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(meeting.created_at || meeting.meeting_date)}
                  </span>
                </button>
              );
            })}
          </div>
        </HqCard>

        <HqCard className="p-5">
          <div className="flex items-center gap-2">
            <input
              aria-label="Meeting title"
              className="hq-input font-display text-lg font-bold"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <button
              type="button"
              onClick={() => void removeMeeting()}
              aria-label="Delete meeting"
              title="Delete meeting"
              className="rounded-lg border border-border/50 p-2.5 text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5">
            <span className="hq-label">Tags</span>
            <TagPicker tags={tags} value={tagIds} onChange={setTagIds} />
          </div>

          <div className="mt-5">
            <span className="hq-label">Attendance</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {attendanceMembers.map((member) => (
                <label
                  key={member.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border/40 bg-background/40 px-3 py-2.5 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(present[member.id])}
                    onChange={(event) =>
                      setPresent((prev) => ({ ...prev, [member.id]: event.target.checked }))
                    }
                    className="h-4 w-4 accent-[hsl(var(--primary))]"
                  />
                  <span>{member.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <Field label="Notes (Markdown)">
              <textarea
                className="hq-input min-h-[280px] font-mono text-xs leading-5"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="What did the team work on?"
              />
            </Field>
          </div>

          <HqButton className="mt-4" onClick={() => void saveNotes()} disabled={saving}>
            <Save size={15} aria-hidden="true" /> {saving ? "Saving..." : "Save Notes"}
          </HqButton>
        </HqCard>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Schedule (events + meetings)
// ---------------------------------------------------------------------------
interface TimelineItem {
  kind: "event" | "meeting";
  id: string;
  date: Date;
  event?: Row;
  meeting?: Row;
}

export function ScheduleEditPage() {
  const { data, createRow, updateRow, deleteRow } = useHqData();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"event" | "checkpoint">("event");
  const [form, setForm] = useState<Row>({});
  if (!data) return null;

  const items: TimelineItem[] = [
    ...data.events.map((event) => ({
      kind: "event" as const,
      id: `event-${event.id}`,
      date: new Date(event.event_date),
      event,
    })),
    ...data.meetings.map((meeting) => {
      const [y, m, d] = String(meeting.meeting_date || "").split("-").map(Number);
      const date = new Date(y || 1970, (m || 1) - 1, d || 1, 12, 0, 0);
      return { kind: "meeting" as const, id: `meeting-${meeting.id}`, date, meeting };
    }),
  ];
  const cutoff = Date.now() - 12 * 36e5;
  const upcoming = items.filter((item) => item.date.getTime() >= cutoff).sort((a, b) => +a.date - +b.date);
  const past = items.filter((item) => item.date.getTime() < cutoff).sort((a, b) => +b.date - +a.date);

  function openNew(nextKind: "event" | "checkpoint") {
    setKind(nextKind);
    setForm({
      title: "",
      event_type: nextKind === "checkpoint" ? "checkpoint" : "match",
      event_date: "",
      location: "",
      description: "",
      is_public: false,
    });
    setOpen(true);
  }

  function openEdit(event: Row) {
    setKind("event");
    setForm({ ...event, event_date: toLocalInput(event.event_date), is_public: Boolean(event.is_public) });
    setOpen(true);
  }

  async function save() {
    if (!String(form.title || "").trim() || !form.event_date) return;
    const payload = {
      title: form.title.trim(),
      event_type: form.event_type || "other",
      event_date: new Date(form.event_date).toISOString(),
      location: form.location || "",
      description: form.description || "",
      is_public: Boolean(form.is_public),
      tag_ids: form.tag_ids || [],
    };
    try {
      if (form.id) await updateRow("events", form.id, payload);
      else await createRow("events", payload);
      setOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function removeEvent(event: Row) {
    if (!window.confirm(`Delete "${event.title}"?`)) return;
    try {
      await deleteRow("events", event.id);
    } catch {
      // Toast shown.
    }
  }

  async function togglePublic(event: Row) {
    try {
      await updateRow("events", event.id, { is_public: !event.is_public });
    } catch {
      // Toast shown.
    }
  }

  function renderItem(item: TimelineItem, isUpcoming: boolean) {
    if (item.kind === "meeting") {
      const meeting = item.meeting!;
      return (
        <HqCard key={item.id} className="p-4 opacity-90">
          <div className="flex items-start gap-3">
            <CalendarPlus size={16} className="mt-1 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-base font-bold">{meeting.title}</h3>
              <div className="mt-0.5 text-xs uppercase tracking-wider text-muted-foreground">Team Meeting</div>
              <div className="mt-1.5 text-sm text-muted-foreground">{formatDate(meeting.meeting_date)}</div>
              <Link
                to={`/hq/meetings?open=${meeting.id}`}
                className="mt-2 inline-block text-xs font-medium text-primary hover:underline"
              >
                Open meeting notes →
              </Link>
            </div>
          </div>
        </HqCard>
      );
    }
    const event = item.event!;
    const days = Math.ceil((item.date.getTime() - Date.now()) / 864e5);
    return (
      <HqCard
        key={item.id}
        className={`p-4 ${isUpcoming ? "border-primary/40" : "opacity-85"}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold">{event.title}</h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider">
              <span className="text-primary">{event.event_type || "other"}</span>
              <span className="text-muted-foreground">·</span>
              <span className={event.is_public ? "text-primary" : "text-muted-foreground"}>
                {event.is_public ? "Public" : "Internal"}
              </span>
            </div>
            <div className="mt-1.5 text-sm text-muted-foreground">{formatDateTime(event.event_date)}</div>
            {event.location && (
              <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin size={12} aria-hidden="true" /> {event.location}
              </div>
            )}
            {event.description && <p className="mt-2 text-sm">{event.description}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void togglePublic(event)}
                className="rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
              >
                {event.is_public ? "Make internal" : "Make public"}
              </button>
              <button
                type="button"
                onClick={() => openEdit(event)}
                className="inline-flex items-center gap-1 rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
              >
                <Pencil size={11} aria-hidden="true" /> Edit
              </button>
              <button
                type="button"
                onClick={() => void removeEvent(event)}
                className="inline-flex items-center gap-1 rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
              >
                <Trash2 size={11} aria-hidden="true" /> Delete
              </button>
            </div>
          </div>
          {isUpcoming && days >= 0 && (
            <span className="shrink-0 font-display text-sm text-primary">{days === 0 ? "TODAY" : `${days}d`}</span>
          )}
        </div>
      </HqCard>
    );
  }

  return (
    <>
      <HqHeader
        title="Schedule"
        subtitle="Every match, checkpoint, deadline, and team meeting on one timeline, soonest first. Meetings come straight from the Meetings tab."
        actions={
          <>
            <HqButton variant="secondary" onClick={() => openNew("checkpoint")}>
              <Flag size={14} aria-hidden="true" /> New Checkpoint
            </HqButton>
            <HqButton onClick={() => openNew("event")}>
              <Plus size={15} aria-hidden="true" /> New Event
            </HqButton>
          </>
        }
      />

      <div className="mx-auto max-w-4xl">
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-[0.2em] text-primary">Upcoming</h2>
        {upcoming.length === 0 ? (
          <EmptyState>No upcoming events or meetings.</EmptyState>
        ) : (
          <div className="space-y-3">{upcoming.map((item) => renderItem(item, true))}</div>
        )}

        <h2 className="mb-3 mt-10 font-display text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Past
        </h2>
        {past.length === 0 ? (
          <EmptyState>Nothing in the past yet.</EmptyState>
        ) : (
          <div className="space-y-3">{past.map((item) => renderItem(item, false))}</div>
        )}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`${form.id ? "Edit" : "New"} ${kind === "checkpoint" ? "Checkpoint" : "Event"}`}
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <input
              className="hq-input"
              value={form.title || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </Field>
          <Field label="Type">
            <select
              className="hq-input"
              value={form.event_type || "other"}
              onChange={(event) => setForm((prev) => ({ ...prev, event_type: event.target.value }))}
            >
              <option value="match">Match</option>
              <option value="other">Other</option>
              <option value="checkpoint">Checkpoint</option>
              <option value="meeting">Meeting</option>
            </select>
          </Field>
          <Field label="Date and time">
            <input
              type="datetime-local"
              className="hq-input"
              value={form.event_date || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, event_date: event.target.value }))}
            />
          </Field>
          <Field label="Location" className="sm:col-span-2">
            <input
              className="hq-input"
              value={form.location || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={3}
              value={form.description || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <Checkbox
              checked={Boolean(form.is_public)}
              onChange={(checked) => setForm((prev) => ({ ...prev, is_public: checked }))}
              label="Show on the public schedule"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void save()} disabled={!String(form.title || "").trim() || !form.event_date}>
            Save
          </HqButton>
        </div>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Match Results
// ---------------------------------------------------------------------------
export function ResultsEditPage() {
  const { data } = useHqData();
  if (!data) return null;
  return (
    <CrudPage
      table="match_results"
      title="Match Results"
      subtitle="Log each qualification or elimination match. Manual only — no external APIs."
      singular="Result"
      defaults={{ result: "W", our_alliance: "red", rp: 0, red_score: 0, blue_score: 0 }}
      newLabel="New"
      emptyText='No items yet — hit "New" to add one.'
      fields={[
        { key: "event_label", label: "Event", placeholder: "Event name" },
        { key: "match_number", label: "Match", placeholder: "Q1" },
        {
          key: "our_alliance",
          label: "Our alliance",
          type: "select",
          options: [
            { label: "Red", value: "red" },
            { label: "Blue", value: "blue" },
          ],
        },
        {
          key: "result",
          label: "Result",
          type: "select",
          options: [
            { label: "Win", value: "W" },
            { label: "Loss", value: "L" },
            { label: "Tie", value: "T" },
          ],
        },
        { key: "red_score", label: "Red score", type: "number" },
        { key: "blue_score", label: "Blue score", type: "number" },
        { key: "rp", label: "Ranking points", type: "number" },
        { key: "notes", label: "Notes", type: "textarea", full: true },
      ]}
      renderItem={(row, actions) => (
        <HqCard className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-base font-bold">
                {row.event_label || "Match"} <span className="text-primary">· {row.match_number}</span>
              </h3>
              <div className="mt-1 text-sm text-muted-foreground">
                {row.our_alliance === "red" ? "Red" : "Blue"} alliance · Red {row.red_score} – Blue {row.blue_score}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-primary/15 px-2 py-0.5 font-display uppercase text-primary">
                  {row.result === "W" ? "Win" : row.result === "L" ? "Loss" : "Tie"}
                </span>
                <span className="rounded-full bg-secondary px-2 py-0.5 font-display uppercase text-muted-foreground">
                  {row.rp ?? 0} RP
                </span>
              </div>
              {row.notes && <p className="mt-2 text-sm text-muted-foreground">{row.notes}</p>}
            </div>
            <RowButtons onEdit={actions.edit} onRemove={actions.remove} />
          </div>
        </HqCard>
      )}
    />
  );
}
