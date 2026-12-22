import { useMemo, useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useHqData, type Row } from "../HqDataContext";
import { Checkbox, EmptyState, Field, HqButton, HqCard, HqHeader, ImageField, Modal, TagPicker } from "../ui";
import { cn, toLocalInput } from "../../lib/utils";

export interface FieldDef {
  key: string;
  label: string;
  type?: "text" | "textarea" | "number" | "date" | "datetime" | "select" | "checkbox" | "image" | "tags" | "season" | "code";
  options?: { label: string; value: string }[];
  placeholder?: string;
  hint?: string;
  full?: boolean;
  rows?: number;
  hideInList?: boolean;
  numeric?: boolean;
}

export interface RowActions {
  edit: () => void;
  remove: () => void;
}

interface CrudPageProps {
  table: string;
  title: string;
  subtitle?: string;
  singular: string;
  fields: FieldDef[];
  defaults?: Row;
  renderItem?: (row: Row, actions: RowActions) => ReactNode;
  sort?: (a: Row, b: Row) => number;
  emptyText?: string;
  modalWide?: boolean;
  newLabel?: string;
  extraActions?: ReactNode;
  listClassName?: string;
}

export function CrudPage({
  table,
  title,
  subtitle,
  singular,
  fields,
  defaults = {},
  renderItem,
  sort,
  emptyText,
  modalWide,
  newLabel,
  extraActions,
  listClassName,
}: CrudPageProps) {
  const { data, createRow, updateRow, deleteRow, notify } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  const tags = data?.tags || [];
  const seasons = data?.seasons || [];
  const rawRows: Row[] = data?.[table] || [];
  const rows = useMemo(() => {
    const copy = [...rawRows];
    if (sort) copy.sort(sort);
    return copy;
  }, [data, table, sort]);
  if (!data) return null;

  function openNew() {
    setForm({ ...defaults });
    setOpen(true);
  }

  function openEdit(row: Row) {
    const next: Row = { id: row.id };
    for (const field of fields) {
      const value = row[field.key];
      if (field.type === "datetime") next[field.key] = toLocalInput(value);
      else if (field.type === "tags") next[field.key] = Array.isArray(value) ? value : [];
      else if (field.type === "checkbox") next[field.key] = Boolean(value);
      else next[field.key] = value ?? "";
    }
    setForm(next);
    setOpen(true);
  }

  async function save() {
    const payload: Row = {};
    for (const field of fields) {
      let value = form[field.key];
      if (field.type === "number" || field.numeric) {
        value = value === "" || value === null || value === undefined ? null : Number(value);
      } else if (field.type === "checkbox") {
        value = Boolean(value);
      } else if (field.type === "tags") {
        value = Array.isArray(value) ? value : [];
      } else if (field.type === "datetime") {
        value = value ? new Date(value).toISOString() : null;
      }
      payload[field.key] = value;
    }
    try {
      if (form.id) await updateRow(table, String(form.id), payload);
      else await createRow(table, payload);
      setOpen(false);
    } catch {
      // The toast shows the error. Keep the modal open so fields are not lost.
    }
  }

  async function remove(row: Row) {
    const label = row[fields[0].key] || singular;
    if (!window.confirm(`Delete "${String(label).slice(0, 80)}"? This cannot be undone.`)) return;
    try {
      await deleteRow(table, String(row.id));
    } catch {
      // Toast already shown.
    }
  }

  function renderField(field: FieldDef) {
    const value = form[field.key];
    const set = (next: any) => setForm((prev) => ({ ...prev, [field.key]: next }));
    const control = () => {
      switch (field.type) {
        case "textarea":
          return (
            <textarea
              className="hq-input"
              rows={field.rows || 4}
              placeholder={field.placeholder}
              value={value ?? ""}
              onChange={(event) => set(event.target.value)}
            />
          );
        case "code":
          return (
            <textarea
              className="hq-input font-mono text-xs leading-5"
              rows={field.rows || 14}
              placeholder={field.placeholder}
              spellCheck={false}
              value={value ?? ""}
              onChange={(event) => set(event.target.value)}
            />
          );
        case "number":
          return (
            <input
              type="number"
              step="any"
              className="hq-input"
              placeholder={field.placeholder}
              value={value ?? ""}
              onChange={(event) => set(event.target.value)}
            />
          );
        case "date":
          return (
            <input
              type="date"
              className="hq-input"
              value={value ?? ""}
              onChange={(event) => set(event.target.value)}
            />
          );
        case "datetime":
          return (
            <input
              type="datetime-local"
              className="hq-input"
              value={value ?? ""}
              onChange={(event) => set(event.target.value)}
            />
          );
        case "select":
          return (
            <select className="hq-input" value={value ?? ""} onChange={(event) => set(event.target.value)}>
              {(field.options || []).map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          );
        case "season":
          return (
            <select className="hq-input" value={value ?? ""} onChange={(event) => set(event.target.value || "")}>
              <option value="">No season / all seasons</option>
              {seasons.map((season) => (
                <option key={season.id} value={season.id}>
                  {season.year} · {season.name}
                </option>
              ))}
            </select>
          );
        case "checkbox":
          return <Checkbox checked={Boolean(value)} onChange={set} label={field.placeholder || "Yes"} />;
        case "tags":
          return <TagPicker tags={tags} value={Array.isArray(value) ? value : []} onChange={set} />;
        case "image":
          return (
            <ImageField
              label=""
              value={value ?? ""}
              onChange={set}
              folder={table}
              placeholder={field.placeholder || "Paste an image URL or upload a file"}
            />
          );
        default:
          return (
            <input
              className="hq-input"
              placeholder={field.placeholder}
              value={value ?? ""}
              onChange={(event) => set(event.target.value)}
            />
          );
      }
    };

    if (field.type === "checkbox" || field.type === "tags" || field.type === "image") {
      return (
        <div key={field.key} className={cn(field.full && "sm:col-span-2")}>
          {field.type !== "image" && <span className="hq-label">{field.label}</span>}
          {control()}
          {field.hint && <span className="mt-1 block text-xs text-muted-foreground">{field.hint}</span>}
        </div>
      );
    }
    return (
      <Field key={field.key} label={field.label} hint={field.hint} className={cn(field.full && "sm:col-span-2")}>
        {control()}
      </Field>
    );
  }

  return (
    <>
      <HqHeader
        title={title}
        subtitle={subtitle}
        actions={
          <>
            {extraActions}
            <HqButton onClick={openNew}>
              <Plus size={15} aria-hidden="true" /> {newLabel || "New"}
            </HqButton>
          </>
        }
      />

      {rows.length === 0 ? (
        <EmptyState>{emptyText || `No items yet — hit "${newLabel || "New"}" to add one.`}</EmptyState>
      ) : renderItem ? (
        <div className={listClassName || "space-y-3"}>
          {rows.map((row) => (
            <div key={row.id}>{renderItem(row, { edit: () => openEdit(row), remove: () => void remove(row) })}</div>
          ))}
        </div>
      ) : (
        <div className={listClassName || "grid grid-cols-1 gap-4 md:grid-cols-2"}>
          {rows.map((row) => (
            <HqCard key={row.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-base font-bold">{row[fields[0].key] || "Untitled"}</h3>
                  {fields.slice(1, 4).map((field) =>
                    row[field.key] && typeof row[field.key] !== "object" ? (
                      <div key={field.key} className="mt-1 text-sm text-muted-foreground">
                        {field.label}: {String(row[field.key]).slice(0, 160)}
                      </div>
                    ) : null,
                  )}
                </div>
                <RowButtons onEdit={() => openEdit(row)} onRemove={() => void remove(row)} />
              </div>
            </HqCard>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={`${form.id ? "Edit" : "New"} ${singular}`} wide={modalWide}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map(renderField)}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void save()}>Save</HqButton>
        </div>
      </Modal>
    </>
  );
}

export function RowButtons({ onEdit, onRemove }: { onEdit: () => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit"
        title="Edit"
        className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-primary/50 hover:text-primary"
      >
        <Pencil size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Delete"
        title="Delete"
        className="rounded-lg border border-border/50 p-1.5 text-muted-foreground transition hover:border-destructive/50 hover:text-destructive"
      >
        <Trash2 size={13} aria-hidden="true" />
      </button>
    </div>
  );
}
