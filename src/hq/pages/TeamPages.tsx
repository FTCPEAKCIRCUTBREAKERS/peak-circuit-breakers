import { useEffect, useState } from "react";
import {
  Bot,
  CalendarClock,
  Code2,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  User,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";
import { useHqData, type Row } from "../HqDataContext";
import { Checkbox, EmptyState, Field, HqButton, HqCard, HqHeader, ImageField, Modal, TagBadge, TagPicker } from "../ui";
import { assetUrl, toLocalInput } from "../../lib/utils";

// ---------------------------------------------------------------------------
// Edit Team
// ---------------------------------------------------------------------------
export function TeamEditPage() {
  const { data, createRow, updateRow, deleteRow } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  if (!data) return null;
  const d = data;

  function openNew(mentor: boolean) {
    const maxOrder = Math.max(0, ...d.members.map((m) => Number(m.display_order || 0)));
    setForm({
      name: "",
      role: mentor ? "Team Mentor" : "",
      bio: "",
      photo_url: "",
      display_order: maxOrder + 1,
      is_active: true,
      is_mentor: mentor,
    });
    setOpen(true);
  }

  function openEdit(member: Row) {
    setForm({
      ...member,
      bio: member.bio || "",
      photo_url: member.photo_url || "",
      display_order: member.display_order ?? 0,
      is_active: member.is_active !== false,
      is_mentor: Boolean(member.is_mentor),
    });
    setOpen(true);
  }

  async function save() {
    if (!String(form.name || "").trim()) return;
    const payload = {
      name: String(form.name).trim(),
      role: form.role || "",
      bio: form.bio || "",
      photo_url: form.photo_url || null,
      display_order: Number(form.display_order || 0),
      is_active: Boolean(form.is_active),
      is_mentor: Boolean(form.is_mentor),
    };
    try {
      if (form.id) await updateRow("members", form.id, payload);
      else await createRow("members", payload);
      setOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function remove(member: Row) {
    if (!window.confirm(`Delete ${member.name}? Their attendance rows will also be removed.`)) return;
    try {
      await deleteRow("members", member.id);
    } catch {
      // Toast shown.
    }
  }

  const students = data.members.filter((m) => !m.is_mentor).sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  const mentors = data.members.filter((m) => m.is_mentor).sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));

  function memberCard(member: Row) {
    return (
      <HqCard key={member.id} className="flex items-start gap-3 p-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-border/50 bg-secondary/50">
          {member.photo_url ? (
            <img src={assetUrl(member.photo_url)} alt={member.name} className="h-full w-full object-cover" />
          ) : (
            <User size={22} className="text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base font-bold">{member.name}</h3>
            {member.is_active === false && (
              <span className="rounded-full bg-secondary px-2 py-0.5 font-display text-[9px] uppercase tracking-wider text-muted-foreground">
                Inactive
              </span>
            )}
          </div>
          <div className="mt-0.5 font-display text-[11px] uppercase tracking-wider text-primary">{member.role}</div>
          {member.bio && <p className="mt-1.5 text-sm text-muted-foreground">{member.bio}</p>}
          <div className="mt-1 text-[11px] text-muted-foreground">Order {member.display_order ?? 0}</div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(member)}
            aria-label={`Edit ${member.name}`}
            className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-primary/50 hover:text-primary"
          >
            <Pencil size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => void remove(member)}
            aria-label={`Delete ${member.name}`}
            className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
          >
            <Trash2 size={13} aria-hidden="true" />
          </button>
        </div>
      </HqCard>
    );
  }

  return (
    <>
      <HqHeader
        title="Edit Team"
        subtitle="Update how the team appears on the public site."
        actions={
          <>
            <HqButton variant="secondary" onClick={() => openNew(false)}>
              <UserPlus size={14} aria-hidden="true" /> Add Member
            </HqButton>
            <HqButton onClick={() => openNew(true)}>
              <Plus size={15} aria-hidden="true" /> Add Mentor
            </HqButton>
          </>
        }
      />

      <div className="mb-8">
        <h2 className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Students</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{students.map(memberCard)}</div>
        {students.length === 0 && <EmptyState>No students yet.</EmptyState>}
      </div>

      <div>
        <h2 className="mb-3 font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Mentors</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{mentors.map(memberCard)}</div>
        {mentors.length === 0 && <EmptyState>No mentors yet.</EmptyState>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit Member" : form.is_mentor ? "Add Mentor" : "Add Member"}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input
              className="hq-input"
              value={form.name || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </Field>
          <Field label="Role">
            <input
              className="hq-input"
              value={form.role || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))}
            />
          </Field>
          <Field label="Bio" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={3}
              value={form.bio || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, bio: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <ImageField
              label="Photo"
              value={form.photo_url || ""}
              onChange={(url) => setForm((prev) => ({ ...prev, photo_url: url }))}
              folder="members"
            />
          </div>
          <Field label="Order">
            <input
              type="number"
              className="hq-input"
              value={form.display_order ?? 0}
              onChange={(event) => setForm((prev) => ({ ...prev, display_order: event.target.value }))}
            />
          </Field>
          <div className="flex flex-col justify-end gap-2 pb-2">
            <Checkbox
              checked={form.is_active !== false}
              onChange={(checked) => setForm((prev) => ({ ...prev, is_active: checked }))}
              label="Active (visible on site)"
            />
            <Checkbox
              checked={Boolean(form.is_mentor)}
              onChange={(checked) => setForm((prev) => ({ ...prev, is_mentor: checked }))}
              label="Mentor"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void save()} disabled={!String(form.name || "").trim()}>
            Save
          </HqButton>
        </div>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Edit Robot
// ---------------------------------------------------------------------------
const robotIcons = [
  { label: "Cog", value: "Cog" },
  { label: "CPU", value: "Cpu" },
  { label: "Camera", value: "Camera" },
  { label: "Bot", value: "Bot" },
  { label: "Zap", value: "Zap" },
  { label: "Wrench", value: "Wrench" },
];

export function RobotEditPage() {
  const { data, createRow, updateRow, deleteRow, saveSetting } = useHqData();
  const [seasonId, setSeasonId] = useState<string>("");
  const [modelUrl, setModelUrl] = useState("");
  const [specOpen, setSpecOpen] = useState(false);
  const [specForm, setSpecForm] = useState<Row>({});
  const [subOpen, setSubOpen] = useState(false);
  const [subForm, setSubForm] = useState<Row>({});

  const seasons = data?.seasons || [];
  const selectedSeason = seasons.find((season) => season.id === seasonId) || seasons.find((s) => s.is_current) || seasons[0];
  const robot3d = data?.site_settings.find((row) => row.id === "robot_3d")?.value?.url || "";

  useEffect(() => {
    setModelUrl(robot3d);
  }, [robot3d]);

  if (!data || !selectedSeason) return null;

  const specs = data.robot_specs.filter((spec) => spec.season_id === selectedSeason.id);
  const subsystems = data.subsystems.filter((item) => item.season_id === selectedSeason.id);

  function openSpec(spec?: Row) {
    setSpecForm(
      spec
        ? { ...spec, is_public: spec.is_public !== false }
        : { season_id: selectedSeason.id, label: "", value: "", icon: "Cog", display_order: specs.length + 1, is_public: true },
    );
    setSpecOpen(true);
  }

  function openSub(item?: Row) {
    setSubForm(
      item
        ? { ...item, is_public: item.is_public !== false }
        : { season_id: selectedSeason.id, title: "", description: "", icon: "Cog", display_order: subsystems.length + 1, is_public: true },
    );
    setSubOpen(true);
  }

  async function saveSpec() {
    const payload = {
      season_id: selectedSeason.id,
      label: specForm.label || "",
      value: specForm.value || "",
      icon: specForm.icon || "Cog",
      display_order: Number(specForm.display_order || 0),
      is_public: Boolean(specForm.is_public),
    };
    try {
      if (specForm.id) await updateRow("robot_specs", specForm.id, payload);
      else await createRow("robot_specs", payload);
      setSpecOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function saveSub() {
    const payload = {
      season_id: selectedSeason.id,
      title: subForm.title || "",
      description: subForm.description || "",
      icon: subForm.icon || "Cog",
      display_order: Number(subForm.display_order || 0),
      is_public: Boolean(subForm.is_public),
    };
    try {
      if (subForm.id) await updateRow("subsystems", subForm.id, payload);
      else await createRow("subsystems", payload);
      setSubOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function togglePublic(table: string, row: Row) {
    try {
      await updateRow(table, row.id, { is_public: row.is_public === false });
    } catch {
      // Toast shown.
    }
  }

  async function remove(table: string, row: Row, label: string) {
    if (!window.confirm(`Delete "${label}"?`)) return;
    try {
      await deleteRow(table, row.id);
    } catch {
      // Toast shown.
    }
  }

  return (
    <>
      <HqHeader
        title="Edit Robot"
        subtitle="Manage per-season robot specs and subsystems. Toggle visibility per card."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {seasons.map((season) => (
          <button
            key={season.id}
            type="button"
            onClick={() => setSeasonId(season.id)}
            className={`rounded-full border px-4 py-2 font-display text-xs uppercase tracking-wider transition ${
              selectedSeason.id === season.id
                ? "glow border-primary bg-primary text-primary-foreground"
                : "border-border/50 bg-card/50 text-muted-foreground hover:border-primary/50"
            }`}
          >
            {season.name} · {season.year} {season.is_current ? "(current)" : ""}
          </button>
        ))}
      </div>

      <HqCard className="mb-6 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Bot size={17} className="text-primary" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold">3D Robot Model</h2>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">
          Paste a public URL to a Gaussian splat (.splat, .ply, .ksplat) or GLB file. The public Robot page shows an Open 3D
          model link when this is set.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            className="hq-input flex-1"
            value={modelUrl}
            onChange={(event) => setModelUrl(event.target.value)}
            placeholder="https://…/robot.splat"
          />
          <HqButton onClick={() => void saveSetting("robot_3d", { url: modelUrl.trim() })}>
            <Save size={14} aria-hidden="true" /> Save Model
          </HqButton>
        </div>
      </HqCard>

      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Robot Specs</h2>
          <HqButton variant="secondary" size="sm" onClick={() => openSpec()}>
            <Plus size={13} aria-hidden="true" /> Add Spec
          </HqButton>
        </div>
        {specs.length === 0 ? (
          <EmptyState>No specs for this season yet.</EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {specs.map((spec) => (
              <HqCard key={spec.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">{spec.label}</div>
                    <div className="mt-1 font-display text-base font-bold">{spec.value}</div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {spec.icon} · order {spec.display_order ?? 0}
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 font-display text-[9px] uppercase ${
                      spec.is_public === false ? "bg-secondary text-muted-foreground" : "bg-primary/15 text-primary"
                    }`}
                  >
                    {spec.is_public === false ? "Hidden" : "Public"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void togglePublic("robot_specs", spec)}
                    className="rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                  >
                    {spec.is_public === false ? "Show on site" : "Hide from site"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openSpec(spec)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                  >
                    <Pencil size={11} aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove("robot_specs", spec, spec.label)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
                  >
                    <Trash2 size={11} aria-hidden="true" /> Delete
                  </button>
                </div>
              </HqCard>
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Subsystems</h2>
          <HqButton variant="secondary" size="sm" onClick={() => openSub()}>
            <Plus size={13} aria-hidden="true" /> Add Subsystem
          </HqButton>
        </div>
        {subsystems.length === 0 ? (
          <EmptyState>No subsystems for this season yet.</EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {subsystems.map((item) => (
              <HqCard key={item.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                    <div className="mt-1.5 text-[11px] text-muted-foreground">
                      {item.icon} · order {item.display_order ?? 0}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-display text-[9px] uppercase ${
                      item.is_public === false ? "bg-secondary text-muted-foreground" : "bg-primary/15 text-primary"
                    }`}
                  >
                    {item.is_public === false ? "Hidden" : "Public"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void togglePublic("subsystems", item)}
                    className="rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                  >
                    {item.is_public === false ? "Show on site" : "Hide from site"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openSub(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                  >
                    <Pencil size={11} aria-hidden="true" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove("subsystems", item, item.title)}
                    className="inline-flex items-center gap-1 rounded-lg border border-border/50 px-2.5 py-1 text-xs text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
                  >
                    <Trash2 size={11} aria-hidden="true" /> Delete
                  </button>
                </div>
              </HqCard>
            ))}
          </div>
        )}
      </div>

      <Modal open={specOpen} onClose={() => setSpecOpen(false)} title={specForm.id ? "Edit Spec" : "Add Spec"}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Label">
            <input
              className="hq-input"
              value={specForm.label || ""}
              onChange={(event) => setSpecForm((prev) => ({ ...prev, label: event.target.value }))}
            />
          </Field>
          <Field label="Value">
            <input
              className="hq-input"
              value={specForm.value || ""}
              onChange={(event) => setSpecForm((prev) => ({ ...prev, value: event.target.value }))}
            />
          </Field>
          <Field label="Icon">
            <select
              className="hq-input"
              value={specForm.icon || "Cog"}
              onChange={(event) => setSpecForm((prev) => ({ ...prev, icon: event.target.value }))}
            >
              {robotIcons.map((icon) => (
                <option key={icon.value} value={icon.value}>
                  {icon.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Order">
            <input
              type="number"
              className="hq-input"
              value={specForm.display_order ?? 0}
              onChange={(event) => setSpecForm((prev) => ({ ...prev, display_order: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <Checkbox
              checked={specForm.is_public !== false}
              onChange={(checked) => setSpecForm((prev) => ({ ...prev, is_public: checked }))}
              label="Visible on the public site"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setSpecOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void saveSpec()} disabled={!specForm.label || !specForm.value}>
            Save
          </HqButton>
        </div>
      </Modal>

      <Modal open={subOpen} onClose={() => setSubOpen(false)} title={subForm.id ? "Edit Subsystem" : "Add Subsystem"}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <input
              className="hq-input"
              value={subForm.title || ""}
              onChange={(event) => setSubForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={3}
              value={subForm.description || ""}
              onChange={(event) => setSubForm((prev) => ({ ...prev, description: event.target.value }))}
            />
          </Field>
          <Field label="Icon">
            <select
              className="hq-input"
              value={subForm.icon || "Cog"}
              onChange={(event) => setSubForm((prev) => ({ ...prev, icon: event.target.value }))}
            >
              {robotIcons.map((icon) => (
                <option key={icon.value} value={icon.value}>
                  {icon.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Order">
            <input
              type="number"
              className="hq-input"
              value={subForm.display_order ?? 0}
              onChange={(event) => setSubForm((prev) => ({ ...prev, display_order: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <Checkbox
              checked={subForm.is_public !== false}
              onChange={(checked) => setSubForm((prev) => ({ ...prev, is_public: checked }))}
              label="Visible on the public site"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setSubOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void saveSub()} disabled={!subForm.title}>
            Save
          </HqButton>
        </div>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Code Library
// ---------------------------------------------------------------------------
function buildSnippet(fullCode: string, ranges: string) {
  const lines = fullCode.replace(/\r/g, "").split("\n");
  const picked = new Set<number>();
  for (const part of ranges.split(",")) {
    const [startRaw, endRaw] = part.trim().split("-");
    const start = Number(startRaw);
    const end = Number(endRaw || startRaw);
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
    for (let i = Math.max(1, start); i <= Math.min(lines.length, end); i++) picked.add(i);
  }
  return [...picked]
    .sort((a, b) => a - b)
    .map((lineNo) => lines[lineNo - 1])
    .join("\n");
}

export function ProgramsEditPage() {
  const { data, createRow, updateRow, deleteRow } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  if (!data) return null;
  const tags = data.tags || [];
  const tagMap = new Map(tags.map((tag) => [tag.id, tag]));
  const seasons = data.seasons || [];
  const programs = [...data.programs].sort(
    (a, b) => Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured)) || (a.display_order ?? 0) - (b.display_order ?? 0),
  );
  const featuredCount = data.programs.filter((p) => p.is_featured).length;
  const d = data;

  function openNew() {
    const current = d.seasons.find((s) => s.is_current) || d.seasons[0];
    setForm({
      title: "",
      filename: "",
      season_id: current?.id || "",
      description: "",
      full_code: "",
      public_snippet: "",
      public_line_ranges: "",
      is_featured: false,
      is_public: false,
      tag_ids: [],
      display_order: 0,
    });
    setOpen(true);
  }

  function openEdit(program: Row) {
    setForm({
      ...program,
      season_id: program.season_id || "",
      tag_ids: program.tag_ids || [],
      is_featured: Boolean(program.is_featured),
      is_public: Boolean(program.is_public),
    });
    setOpen(true);
  }

  async function save() {
    if (!String(form.title || "").trim()) return;
    const payload = {
      title: String(form.title).trim(),
      filename: form.filename || "",
      season_id: form.season_id || null,
      description: form.description || "",
      full_code: form.full_code || "",
      public_snippet: form.public_snippet || "",
      public_line_ranges: form.public_line_ranges || null,
      is_featured: Boolean(form.is_featured),
      is_public: Boolean(form.is_public),
      tag_ids: form.tag_ids || [],
      display_order: Number(form.display_order || 0),
    };
    try {
      if (form.id) await updateRow("programs", form.id, payload);
      else await createRow("programs", payload);
      setOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function remove(program: Row) {
    if (!window.confirm(`Delete "${program.title}" from the code library?`)) return;
    try {
      await deleteRow("programs", program.id);
    } catch {
      // Toast shown.
    }
  }

  return (
    <>
      <HqHeader
        title="Code Library"
        subtitle="Java programs. Max 3 featured. Set line ranges like 12-14,20-25 to control what the public site sees."
        actions={
          <HqButton onClick={openNew}>
            <Plus size={15} aria-hidden="true" /> New Program
          </HqButton>
        }
      />

      <div className="mb-4 flex items-center gap-2 font-display text-xs uppercase tracking-[0.18em] text-primary">
        <Star size={13} aria-hidden="true" /> Featured ({featuredCount}/3)
      </div>

      {programs.length === 0 ? (
        <EmptyState>No programs yet. Click New Program to add the first one.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {programs.map((program) => (
            <HqCard key={program.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold">{program.title}</h3>
                    {program.is_featured && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 font-display text-[9px] uppercase tracking-wider text-primary">
                        <Star size={9} aria-hidden="true" /> Featured
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 font-display text-[9px] uppercase tracking-wider ${
                        program.is_public ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {program.is_public ? "Public" : "Private"}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {program.filename || "No filename"} · {String(program.full_code || "").split("\n").length} lines
                  </div>
                  {program.description && (
                    <p className="mt-2 text-sm text-muted-foreground">{program.description}</p>
                  )}
                  {(program.tag_ids || []).length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {(program.tag_ids || []).map((id: string) => {
                        const tag = tagMap.get(id);
                        return tag ? <TagBadge key={id} tag={tag} /> : null;
                      })}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(program)}
                    aria-label={`Edit ${program.title}`}
                    className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-primary/50 hover:text-primary"
                  >
                    <Pencil size={13} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(program)}
                    aria-label={`Delete ${program.title}`}
                    className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>
              {program.is_public && program.public_snippet && (
                <pre className="hq-scroll mt-3 max-h-32 overflow-auto rounded-lg border border-border/40 bg-background/60 p-3 font-mono text-[11px] leading-5 text-muted-foreground">
                  {program.public_snippet}
                </pre>
              )}
            </HqCard>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit Program" : "New Program"} wide>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Title">
            <input
              className="hq-input"
              value={form.title || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />
          </Field>
          <Field label="Filename">
            <input
              className="hq-input"
              placeholder="Move.java"
              value={form.filename || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, filename: event.target.value }))}
            />
          </Field>
          <Field label="Season">
            <select
              className="hq-input"
              value={form.season_id || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, season_id: event.target.value }))}
            >
              <option value="">No season</option>
              {seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.year} · {season.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Order">
            <input
              type="number"
              className="hq-input"
              value={form.display_order ?? 0}
              onChange={(event) => setForm((prev) => ({ ...prev, display_order: event.target.value }))}
            />
          </Field>
          <Field label="Description" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={2}
              value={form.description || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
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
          <Field label="Full source" className="sm:col-span-2" hint="Private unless you publish a snippet below.">
            <textarea
              className="hq-input font-mono text-xs leading-5"
              rows={12}
              spellCheck={false}
              value={form.full_code || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, full_code: event.target.value }))}
            />
          </Field>
          <Field label="Public line ranges" hint="Example: 12-14,20-25">
            <input
              className="hq-input"
              value={form.public_line_ranges || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, public_line_ranges: event.target.value }))}
            />
          </Field>
          <div className="flex items-end gap-2">
            <HqButton
              variant="secondary"
              size="sm"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  public_snippet: buildSnippet(String(prev.full_code || ""), String(prev.public_line_ranges || "")),
                }))
              }
              disabled={!form.public_line_ranges}
            >
              Build snippet from ranges
            </HqButton>
          </div>
          <Field label="Public snippet" className="sm:col-span-2" hint="Only this text is shown on the public Coding page.">
            <textarea
              className="hq-input font-mono text-xs leading-5"
              rows={7}
              spellCheck={false}
              value={form.public_snippet || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, public_snippet: event.target.value }))}
            />
          </Field>
          <Checkbox
            checked={Boolean(form.is_featured)}
            onChange={(checked) => setForm((prev) => ({ ...prev, is_featured: checked }))}
            label="Featured program (max 3)"
          />
          <Checkbox
            checked={Boolean(form.is_public)}
            onChange={(checked) => setForm((prev) => ({ ...prev, is_public: checked }))}
            label="Show on the public Coding page"
          />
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
// Edit Home & Story
// ---------------------------------------------------------------------------
export function HomeEditPage() {
  const { data, saveSetting } = useHqData();
  const home = data?.site_settings.find((row) => row.id === "home")?.value || {};
  const story = data?.site_settings.find((row) => row.id === "team_story")?.value || {};
  const currentSchedule = data?.site_settings.find((row) => row.id === "current_schedule")?.value || {};
  const nextEvent = data?.site_settings.find((row) => row.id === "next_event")?.value || {};

  const [homeForm, setHomeForm] = useState<Row>({});
  const [storyText, setStoryText] = useState("");
  const [scheduleForm, setScheduleForm] = useState<Row>({});
  const [eventForm, setEventForm] = useState<Row>({});
  const [saving, setSaving] = useState("");

  useEffect(() => {
    setHomeForm({
      hero_tagline: home.hero_tagline || "",
      mission: home.mission || "",
      sponsor_name: home.sponsor_name || "",
      sponsor_description: home.sponsor_description || "",
    });
    setStoryText((story.paragraphs || []).join("\n\n"));
    setScheduleForm({
      type: currentSchedule.type || "",
      label: currentSchedule.label || "",
      url: currentSchedule.url || "",
    });
    setEventForm({
      label: nextEvent.label || "",
      date: toLocalInput(nextEvent.date),
    });
  }, [data]);

  if (!data) return null;

  async function save(key: string, settingId: string, value: Record<string, any>) {
    setSaving(key);
    try {
      await saveSetting(settingId, value);
    } catch {
      // Toast shown.
    } finally {
      setSaving("");
    }
  }

  return (
    <>
      <HqHeader title="Edit Home & Story" subtitle="Copy and custom sections shown on the public home and team pages." />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <HqCard className="p-5">
          <h2 className="mb-4 font-display text-lg font-bold">Home Page</h2>
          <div className="space-y-4">
            <Field label="Hero Tagline">
              <input
                className="hq-input"
                value={homeForm.hero_tagline || ""}
                onChange={(event) => setHomeForm((prev) => ({ ...prev, hero_tagline: event.target.value }))}
              />
            </Field>
            <Field label="Mission Statement">
              <textarea
                className="hq-input"
                rows={4}
                value={homeForm.mission || ""}
                onChange={(event) => setHomeForm((prev) => ({ ...prev, mission: event.target.value }))}
              />
            </Field>
            <Field label="Sponsor Name">
              <input
                className="hq-input"
                value={homeForm.sponsor_name || ""}
                onChange={(event) => setHomeForm((prev) => ({ ...prev, sponsor_name: event.target.value }))}
              />
            </Field>
            <Field label="Sponsor Description">
              <textarea
                className="hq-input"
                rows={3}
                value={homeForm.sponsor_description || ""}
                onChange={(event) => setHomeForm((prev) => ({ ...prev, sponsor_description: event.target.value }))}
              />
            </Field>
            <HqButton
              onClick={() =>
                void save("home", "home", {
                  ...home,
                  ...homeForm,
                })
              }
              disabled={saving === "home"}
            >
              <Save size={14} aria-hidden="true" /> {saving === "home" ? "Saving..." : "Save Home"}
            </HqButton>
          </div>
        </HqCard>

        <HqCard className="p-5">
          <h2 className="mb-4 font-display text-lg font-bold">Our Story</h2>
          <Field label="Team story paragraphs" hint="Separate each paragraph with a blank line.">
            <textarea
              className="hq-input min-h-[280px]"
              value={storyText}
              onChange={(event) => setStoryText(event.target.value)}
            />
          </Field>
          <HqButton
            className="mt-4"
            onClick={() =>
              void save("story", "team_story", {
                paragraphs: storyText
                  .split(/\n\s*\n/)
                  .map((paragraph) => paragraph.trim())
                  .filter(Boolean),
              })
            }
            disabled={saving === "story"}
          >
            <Save size={14} aria-hidden="true" /> {saving === "story" ? "Saving..." : "Save Story"}
          </HqButton>
        </HqCard>

        <HqCard className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock size={17} className="text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Current Schedule</h2>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">Shown in the Current Schedule card on /schedule.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select
                className="hq-input"
                value={scheduleForm.type || ""}
                onChange={(event) => setScheduleForm((prev) => ({ ...prev, type: event.target.value }))}
              >
                <option value="">Not posted yet</option>
                <option value="link">Link (live schedule)</option>
                <option value="image">Image</option>
                <option value="pdf">PDF</option>
              </select>
            </Field>
            <Field label="Label">
              <input
                className="hq-input"
                value={scheduleForm.label || ""}
                onChange={(event) => setScheduleForm((prev) => ({ ...prev, label: event.target.value }))}
              />
            </Field>
            <Field label="URL" className="sm:col-span-2">
              <input
                className="hq-input"
                value={scheduleForm.url || ""}
                onChange={(event) => setScheduleForm((prev) => ({ ...prev, url: event.target.value }))}
              />
            </Field>
          </div>
          <HqButton
            className="mt-4"
            onClick={() =>
              void save(
                "schedule",
                "current_schedule",
                scheduleForm.type && scheduleForm.url
                  ? { type: scheduleForm.type, label: scheduleForm.label || "", url: scheduleForm.url }
                  : {},
              )
            }
            disabled={saving === "schedule"}
          >
            <Save size={14} aria-hidden="true" /> {saving === "schedule" ? "Saving..." : "Save Schedule"}
          </HqButton>
        </HqCard>

        <HqCard className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock size={17} className="text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Next Event Countdown</h2>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">
            Adds a live countdown under the NEXT MATCH heading on /schedule. Leave empty to hide it.
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Label">
              <input
                className="hq-input"
                placeholder="Kickoff"
                value={eventForm.label || ""}
                onChange={(event) => setEventForm((prev) => ({ ...prev, label: event.target.value }))}
              />
            </Field>
            <Field label="Date and time">
              <input
                type="datetime-local"
                className="hq-input"
                value={eventForm.date || ""}
                onChange={(event) => setEventForm((prev) => ({ ...prev, date: event.target.value }))}
              />
            </Field>
          </div>
          <HqButton
            className="mt-4"
            onClick={() =>
              void save(
                "event",
                "next_event",
                eventForm.date
                  ? { label: eventForm.label || "Countdown", date: new Date(eventForm.date).toISOString() }
                  : {},
              )
            }
            disabled={saving === "event"}
          >
            <Save size={14} aria-hidden="true" /> {saving === "event" ? "Saving..." : "Save Countdown"}
          </HqButton>
        </HqCard>
      </div>
    </>
  );
}
