import { useState } from "react";
import {
  Award as AwardIcon,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Hammer,
  HeartHandshake,
  Link2,
  Pencil,
  Plus,
  Shield,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useHqAuth } from "../HqAuthContext";
import { useHqData, type Row } from "../HqDataContext";
import { Checkbox, EmptyState, Field, HqButton, HqCard, HqHeader, ImageField, Modal, TagBadge, TagPicker } from "../ui";
import { assetUrl, copyText, formatDate, formatDateTime, slugify, toLocalInput } from "../../lib/utils";
import { CrudPage, RowButtons } from "./CrudPage";

// ---------------------------------------------------------------------------
// Build Log
// ---------------------------------------------------------------------------
export function BuildLogEditPage() {
  const { data, updateRow } = useHqData();
  if (!data) return null;
  const tagMap = new Map((data.tags || []).map((tag) => [tag.id, tag]));

  return (
    <CrudPage
      table="build_log"
      title="Build Log"
      subtitle="Engineering notebook style timeline — feeds public build log."
      singular="Log Entry"
      newLabel="New"
      emptyText='No items yet — hit "New" to add one.'
      defaults={{ is_public: false, display_order: 0 }}
      sort={(a, b) => String(b.created_at || "").localeCompare(String(a.created_at || ""))}
      fields={[
        { key: "title", label: "Title", full: true },
        { key: "milestone_date", label: "Milestone date", type: "date" },
        { key: "display_order", label: "Order", type: "number" },
        { key: "body", label: "Body", type: "textarea", rows: 5, full: true },
        { key: "photo_url", label: "Photo", type: "image", full: true },
        {
          key: "is_public",
          label: "Visibility",
          type: "checkbox",
          placeholder: "Visible on the public Build Log",
          full: true,
        },
      ]}
      renderItem={(row, actions) => (
        <HqCard className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold">{row.title}</h3>
                <span
                  className={`rounded-full px-2 py-0.5 font-display text-[9px] uppercase tracking-wider ${
                    row.is_public ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {row.is_public ? "Public" : "Internal"}
                </span>
              </div>
              {row.milestone_date && (
                <div className="mt-1 font-display text-[11px] uppercase tracking-wider text-primary">
                  {row.milestone_date}
                </div>
              )}
              {row.photo_url && (
                <img
                  src={assetUrl(row.photo_url)}
                  alt={row.title}
                  className="mt-2 max-h-56 w-full rounded-lg object-cover"
                />
              )}
              {row.body && <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{row.body}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void updateRow("build_log", row.id, { is_public: !row.is_public }).catch(() => {})}
                  className="rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                >
                  {row.is_public ? "Make internal" : "Publish to site"}
                </button>
              </div>
            </div>
            <RowButtons onEdit={actions.edit} onRemove={actions.remove} />
          </div>
        </HqCard>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Awards
// ---------------------------------------------------------------------------
export function AwardsEditPage() {
  return (
    <CrudPage
      table="awards"
      title="Awards"
      subtitle="Trophy case for the public awards wall."
      singular="Award"
      newLabel="New"
      defaults={{ display_order: 0 }}
      fields={[
        { key: "name", label: "Award name" },
        { key: "placement", label: "Placement", placeholder: "2nd Place" },
        { key: "event", label: "Event" },
        { key: "awarded_on", label: "Date awarded", type: "date" },
        { key: "description", label: "Description", type: "textarea", rows: 3, full: true },
        { key: "photo_url", label: "Photo", type: "image", full: true },
        { key: "ftc_events_url", label: "FTC Events URL", full: true },
        { key: "display_order", label: "Order", type: "number" },
      ]}
      renderItem={(row, actions) => (
        <HqCard className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <AwardIcon className="mt-0.5 shrink-0 text-primary" size={22} aria-hidden="true" />
              <div className="min-w-0">
                <div className="font-display text-[11px] uppercase tracking-widest text-primary">
                  {row.placement || "Recognition"}
                </div>
                <h3 className="mt-0.5 font-display text-lg font-bold">{row.name}</h3>
                <div className="text-sm text-muted-foreground">{row.event}</div>
                {row.awarded_on && <div className="mt-1 text-xs text-muted-foreground">{formatDate(row.awarded_on)}</div>}
                {row.description && <p className="mt-2 text-sm text-muted-foreground">{row.description}</p>}
              </div>
            </div>
            <RowButtons onEdit={actions.edit} onRemove={actions.remove} />
          </div>
        </HqCard>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Media Gallery
// ---------------------------------------------------------------------------
export function GalleryEditPage() {
  return (
    <CrudPage
      table="media_items"
      title="Media Gallery"
      subtitle="Photos, videos, and clips shown on /gallery. Click a thumbnail to zoom."
      singular="Media Item"
      newLabel="New"
      modalWide
      defaults={{ kind: "image", is_public: true, display_order: 0 }}
      listClassName="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      fields={[
        { key: "title", label: "Title", full: true },
        { key: "caption", label: "Caption", full: true },
        {
          key: "kind",
          label: "Kind",
          type: "select",
          options: [
            { label: "Image", value: "image" },
            { label: "Video", value: "video" },
          ],
        },
        { key: "display_order", label: "Order", type: "number" },
        { key: "season_id", label: "Season", type: "season", full: true },
        { key: "url", label: "Image / video URL", type: "image", full: true },
        { key: "thumb_url", label: "Thumbnail URL (optional)", type: "image", full: true },
        { key: "tag_ids", label: "Tags", type: "tags", full: true },
        {
          key: "is_public",
          label: "Visibility",
          type: "checkbox",
          placeholder: "Visible on the public Gallery",
          full: true,
        },
      ]}
      renderItem={(row, actions) => (
        <HqCard className="overflow-hidden">
          <div className="relative aspect-[4/3] overflow-hidden bg-secondary/40">
            {row.thumb_url || row.url ? (
              <img
                src={assetUrl(row.thumb_url || row.url)}
                alt={row.title || "Gallery item"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-xs text-muted-foreground">No image</div>
            )}
            <span className="absolute left-2 top-2 rounded-full bg-background/80 px-2 py-0.5 font-display text-[9px] uppercase tracking-wider backdrop-blur">
              {row.kind || "image"}
            </span>
            <span
              className={`absolute right-2 top-2 rounded-full px-2 py-0.5 font-display text-[9px] uppercase tracking-wider backdrop-blur ${
                row.is_public ? "bg-primary/90 text-primary-foreground" : "bg-background/80 text-muted-foreground"
              }`}
            >
              {row.is_public ? "Public" : "Hidden"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-2 p-4">
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm font-bold">{row.title || "Untitled"}</h3>
              {row.caption && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{row.caption}</p>}
            </div>
            <RowButtons onEdit={actions.edit} onRemove={actions.remove} />
          </div>
        </HqCard>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Journal
// ---------------------------------------------------------------------------
export function JournalEditPage() {
  return (
    <CrudPage
      table="journal_posts"
      title="Season Journal"
      subtitle="Blog posts shown on /journal. Body is markdown."
      singular="Post"
      newLabel="New"
      modalWide
      defaults={{ author: "Circuit Breakers", is_published: true, published_at: toLocalInput(new Date()) }}
      fields={[
        { key: "title", label: "Title" },
        { key: "slug", label: "Slug", hint: "Used in the URL: /journal/your-slug" },
        { key: "author", label: "Author" },
        { key: "published_at", label: "Publish date", type: "datetime" },
        { key: "excerpt", label: "Excerpt", type: "textarea", rows: 2, full: true },
        { key: "body_md", label: "Body (Markdown)", type: "code", rows: 12, full: true },
        { key: "cover_url", label: "Cover image", type: "image", full: true },
        { key: "season_id", label: "Season", type: "season" },
        { key: "tag_ids", label: "Tags", type: "tags" },
        {
          key: "is_published",
          label: "Visibility",
          type: "checkbox",
          placeholder: "Published on the public Journal",
          full: true,
        },
      ]}
      renderItem={(row, actions) => (
        <HqCard className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold">{row.title}</h3>
                <span
                  className={`rounded-full px-2 py-0.5 font-display text-[9px] uppercase tracking-wider ${
                    row.is_published ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  ● {row.is_published ? "Published" : "Draft"}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                /{row.slug || "no-slug"} · {row.author || "Peak Circuit Breakers"}
                {row.published_at ? ` · ${formatDate(row.published_at)}` : ""}
              </div>
              {row.excerpt && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{row.excerpt}</p>}
            </div>
            <RowButtons onEdit={actions.edit} onRemove={actions.remove} />
          </div>
        </HqCard>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Outreach
// ---------------------------------------------------------------------------
export function OutreachEditPage() {
  return (
    <CrudPage
      table="outreach_events"
      title="Outreach & Impact"
      subtitle="Community events for Inspire / Impact judging."
      singular="Outreach Event"
      newLabel="New"
      defaults={{ type: "mentoring", is_public: false }}
      fields={[
        { key: "title", label: "Title" },
        { key: "event_date", label: "Date", type: "date" },
        { key: "type", label: "Type", placeholder: "mentoring, volunteering, demo..." },
        { key: "hours", label: "Hours", type: "number" },
        { key: "people_reached", label: "People reached", type: "number" },
        { key: "description", label: "Description", type: "textarea", rows: 4, full: true },
        { key: "season_id", label: "Season", type: "season" },
        {
          key: "is_public",
          label: "Visibility",
          type: "checkbox",
          placeholder: "Public outreach item",
        },
      ]}
      renderItem={(row, actions) => (
        <HqCard className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-bold">{row.title}</h3>
              <div className="mt-1 text-xs text-muted-foreground">
                {row.event_date ? `${formatDate(row.event_date)} · ` : ""}
                {row.type || "outreach"}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span>⏱ {row.hours ?? 0}h</span>
                <span>👥 {row.people_reached ?? 0}</span>
              </div>
              {row.description && <p className="mt-2 text-sm text-muted-foreground">{row.description}</p>}
            </div>
            <RowButtons onEdit={actions.edit} onRemove={actions.remove} />
          </div>
        </HqCard>
      )}
    />
  );
}

// ---------------------------------------------------------------------------
// Alumni
// ---------------------------------------------------------------------------
export function AlumniEditPage() {
  return (
    <CrudPage
      table="alumni"
      title="Alumni Wall"
      subtitle="Past team members with current status."
      singular="Alumnus"
      newLabel="New"
      fields={[
        { key: "name", label: "Name" },
        { key: "grad_year", label: "Graduation year" },
        { key: "current_position", label: "Current position", full: true },
        { key: "blurb", label: "Blurb", type: "textarea", rows: 3, full: true },
        { key: "linkedin_url", label: "LinkedIn URL", full: true },
        { key: "photo_url", label: "Photo", type: "image", full: true },
      ]}
    />
  );
}

// ---------------------------------------------------------------------------
// Judge Q&A
// ---------------------------------------------------------------------------
export function JudgeQaEditPage() {
  return (
    <CrudPage
      table="judge_qa"
      title="Judge Q&A Prep"
      subtitle="Likely questions + team answers for pit interviews. HQ-only."
      singular="Question"
      newLabel="New"
      defaults={{ display_order: 0 }}
      fields={[
        { key: "question", label: "Question", type: "textarea", rows: 2, full: true },
        { key: "answer", label: "Team answer", type: "textarea", rows: 5, full: true },
        { key: "category", label: "Category", placeholder: "Engineering, Outreach, Team..." },
        { key: "display_order", label: "Order", type: "number" },
      ]}
    />
  );
}

// ---------------------------------------------------------------------------
// Scouting
// ---------------------------------------------------------------------------
export function ScoutingEditPage() {
  return (
    <CrudPage
      table="scouting_teams"
      title="Opponent Scouting"
      subtitle="Log observed teams for pre-match prep."
      singular="Scouted Team"
      newLabel="New"
      defaults={{ overall_rating: 3, tag_ids: [] }}
      fields={[
        { key: "team_number", label: "Team number" },
        { key: "team_name", label: "Team name" },
        { key: "event_label", label: "Event", full: true },
        { key: "auto_notes", label: "Autonomous notes", type: "textarea", rows: 3, full: true },
        { key: "teleop_notes", label: "Teleop notes", type: "textarea", rows: 3, full: true },
        { key: "endgame_notes", label: "Endgame notes", type: "textarea", rows: 2, full: true },
        { key: "overall_rating", label: "Overall rating (1-5)", type: "number" },
        { key: "notes", label: "Other notes", type: "textarea", rows: 3, full: true },
        { key: "tag_ids", label: "Tags", type: "tags", full: true },
      ]}
    />
  );
}

// ---------------------------------------------------------------------------
// Alliance Board
// ---------------------------------------------------------------------------
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function makeCode() {
  let code = "";
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  return code;
}

export function AllianceEditPage() {
  const { data, createRow, updateRow, deleteRow, notify } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  const [copied, setCopied] = useState("");
  if (!data) return null;

  const codes = [...data.alliance_codes].sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  const submissions = [...data.alliance_submissions].sort((a, b) =>
    String(b.created_at || "").localeCompare(String(a.created_at || "")),
  );

  function openNew() {
    setForm({ code: makeCode(), event_label: "", event_date: "", notes: "" });
    setOpen(true);
  }

  async function save() {
    if (!form.event_label || !form.code) return;
    const payload = {
      code: String(form.code).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12),
      event_label: form.event_label,
      event_date: form.event_date || null,
      notes: form.notes || "",
    };
    try {
      if (form.id) await updateRow("alliance_codes", form.id, payload);
      else await createRow("alliance_codes", payload);
      setOpen(false);
    } catch {
      // Keep modal open (for example, a duplicate code).
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete code ${row.code}?`)) return;
    try {
      await deleteRow("alliance_codes", row.id);
    } catch {
      // Toast shown.
    }
  }

  async function share(code: string) {
    const url = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}/alliance/${code}`;
    try {
      await copyText(url);
      setCopied(code);
      notify("Link copied");
      window.setTimeout(() => setCopied(""), 2000);
    } catch {
      notify("Could not copy the link.", "error");
    }
  }

  return (
    <>
      <HqHeader
        title="Alliance Strategy Board"
        subtitle="Generate a code per event, share the link with partner teams."
        actions={
          <HqButton onClick={openNew}>
            <Plus size={15} aria-hidden="true" /> New Code
          </HqButton>
        }
      />

      <div className="mb-8">
        <h2 className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Active Codes</h2>
        {codes.length === 0 ? (
          <EmptyState>No codes yet.</EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {codes.map((row) => (
              <HqCard key={row.id} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-display text-2xl font-bold tracking-[0.2em] text-gradient">{row.code}</div>
                    <div className="mt-1 font-display text-sm font-bold">{row.event_label}</div>
                    {row.event_date && <div className="text-xs text-muted-foreground">{formatDate(row.event_date)}</div>}
                    {row.notes && <p className="mt-2 text-sm text-muted-foreground">{row.notes}</p>}
                  </div>
                  <RowButtons
                    onEdit={() => {
                      setForm({ ...row, event_date: row.event_date || "" });
                      setOpen(true);
                    }}
                    onRemove={() => void remove(row)}
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <HqButton variant="secondary" size="sm" onClick={() => void share(row.code)}>
                    {copied === row.code ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    {copied === row.code ? "Copied" : "Copy partner link"}
                  </HqButton>
                  <Link
                    to={`/alliance/${row.code}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 px-3 py-1.5 font-display text-xs font-semibold text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                  >
                    <ExternalLink size={12} aria-hidden="true" /> Open board
                  </Link>
                </div>
              </HqCard>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Submissions ({submissions.length})
        </h2>
        {submissions.length === 0 ? (
          <EmptyState>No submissions yet.</EmptyState>
        ) : (
          <div className="space-y-3">
            {submissions.map((row) => (
              <HqCard key={row.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold">
                      Team {row.team_number} <span className="text-primary">· {row.code}</span>
                    </h3>
                    <div className="mt-0.5 text-xs text-muted-foreground">{formatDateTime(row.created_at)}</div>
                    {row.notes && <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{row.notes}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteRow("alliance_submissions", row.id).catch(() => {})}
                    aria-label="Delete submission"
                    className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              </HqCard>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit Code" : "New Code"}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Partner code" hint={form.id ? "Changing the code breaks old links." : "Share this code in the link."}>
            <div className="flex gap-2">
              <input
                className="hq-input font-display uppercase tracking-[0.2em]"
                value={form.code || ""}
                onChange={(event) => setForm((prev) => ({ ...prev, code: event.target.value.toUpperCase() }))}
              />
              <HqButton variant="secondary" size="sm" onClick={() => setForm((prev) => ({ ...prev, code: makeCode() }))}>
                New
              </HqButton>
            </div>
          </Field>
          <Field label="Event label">
            <input
              className="hq-input"
              placeholder="Fort Smith Qualifier"
              value={form.event_label || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, event_label: event.target.value }))}
            />
          </Field>
          <Field label="Event date">
            <input
              type="date"
              className="hq-input"
              value={form.event_date || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, event_date: event.target.value }))}
            />
          </Field>
          <Field label="Notes for partners" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={3}
              value={form.notes || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void save()} disabled={!form.event_label || !form.code}>
            Save
          </HqButton>
        </div>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Executive
// ---------------------------------------------------------------------------
export function ExecPage() {
  const { session } = useHqAuth();
  const { data } = useHqData();
  if (!data) return null;
  const tasksDone = data.tasks.filter((task) => task.status === "done").length;
  const publicCount = data.public.members.length;
  return (
    <>
      <HqHeader title="Executive" subtitle="Executive overview for the current Team HQ session." />
      <HqCard className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Shield className="text-primary" size={20} aria-hidden="true" />
          <h2 className="font-display text-xl font-bold">Executive access is active</h2>
        </div>
        <p className="mb-5 max-w-2xl text-sm text-muted-foreground">
          You are signed in as <span className="font-semibold text-foreground">{session?.member_name}</span> with executive
          access. Use the sidebar tools to update the public site, track the season, and manage the team.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Tasks done", value: tasksDone, icon: Star },
            { label: "Meetings", value: data.meetings.length, icon: Code2 },
            { label: "Programs", value: data.programs.length, icon: Code2 },
            { label: "Public members", value: publicCount, icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rounded-xl border border-border/50 bg-background/40 p-4">
                <Icon size={16} className="mb-2 text-primary" aria-hidden="true" />
                <div className="font-display text-3xl font-bold">{item.value}</div>
                <div className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">{item.label}</div>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/hq/home"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 px-3 py-2 text-sm text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <Link2 size={14} aria-hidden="true" /> Edit public home
          </Link>
          <Link
            to="/hq/team"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 px-3 py-2 text-sm text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <Pencil size={14} aria-hidden="true" /> Edit team
          </Link>
          <Link
            to="/hq/alliance"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 px-3 py-2 text-sm text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <HeartHandshake size={14} aria-hidden="true" /> Alliance board
          </Link>
        </div>
      </HqCard>
    </>
  );
}
