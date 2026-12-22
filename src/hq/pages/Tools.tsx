import { useMemo, useRef, useState } from "react";
import JSZip from "jszip";
import {
  Camera,
  Download,
  FileSpreadsheet,
  ImagePlus,
  Orbit,
  Package,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useHqData, type Row } from "../HqDataContext";
import { EmptyState, Field, HqButton, HqCard, HqHeader, ImageField, Modal } from "../ui";
import { assetUrl, downloadBlob, formatMoney, todayInput } from "../../lib/utils";
import { RowButtons } from "./CrudPage";

// ---------------------------------------------------------------------------
// Parts Inventory
// ---------------------------------------------------------------------------
export function PartsEditPage() {
  const { data, createRow, updateRow, deleteRow } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  if (!data) return null;

  const parts = data.parts_inventory || [];
  const categories = [...new Set(parts.map((part) => String(part.category || "general").toLowerCase()))].sort();
  const lowStock = parts.filter(
    (part) => Number(part.low_stock_threshold || 0) > 0 && Number(part.quantity || 0) <= Number(part.low_stock_threshold || 0),
  );
  const filtered = parts
    .filter((part) => (category === "all" ? true : String(part.category || "general").toLowerCase() === category))
    .filter((part) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return [part.name, part.part_number, part.location, part.notes, part.category]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q));
    })
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));

  function openNew() {
    setForm({ name: "", category: "general", quantity: 0, low_stock_threshold: 0, location: "", part_number: "", notes: "", photo_url: "" });
    setOpen(true);
  }

  function openEdit(part: Row) {
    setForm({
      ...part,
      category: part.category || "general",
      quantity: part.quantity ?? 0,
      low_stock_threshold: part.low_stock_threshold ?? 0,
      location: part.location || "",
      part_number: part.part_number || "",
      notes: part.notes || "",
      photo_url: part.photo_url || "",
    });
    setOpen(true);
  }

  async function save() {
    if (!String(form.name || "").trim()) return;
    const payload = {
      name: String(form.name).trim(),
      category: String(form.category || "general").toLowerCase(),
      quantity: Number(form.quantity || 0),
      low_stock_threshold: Number(form.low_stock_threshold || 0),
      location: form.location || null,
      part_number: form.part_number || null,
      notes: form.notes || null,
      photo_url: form.photo_url || null,
    };
    try {
      if (form.id) await updateRow("parts_inventory", form.id, payload);
      else await createRow("parts_inventory", payload);
      setOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function remove(part: Row) {
    if (!window.confirm(`Delete "${part.name}" from inventory?`)) return;
    try {
      await deleteRow("parts_inventory", part.id);
    } catch {
      // Toast shown.
    }
  }

  return (
    <>
      <HqHeader
        title="Parts Inventory"
        subtitle="Track spares, motors, servos. Snap a photo on your phone when adding."
        actions={
          <HqButton onClick={openNew}>
            <Plus size={15} aria-hidden="true" /> New
          </HqButton>
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-3">
        <HqCard className="p-4">
          <div className="font-display text-2xl font-bold">{parts.length}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Part types</div>
        </HqCard>
        <HqCard className="p-4">
          <div className="font-display text-2xl font-bold">{parts.reduce((sum, part) => sum + Number(part.quantity || 0), 0)}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Total pieces</div>
        </HqCard>
        <HqCard className="p-4">
          <div className={`font-display text-2xl font-bold ${lowStock.length ? "text-destructive" : "text-primary"}`}>
            {lowStock.length}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Low stock</div>
        </HqCard>
      </div>

      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            className="hq-input pl-9"
            placeholder="Search name, part number, location..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <select className="hq-input sm:w-52" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState>No parts match this search.</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((part) => {
            const low =
              Number(part.low_stock_threshold || 0) > 0 && Number(part.quantity || 0) <= Number(part.low_stock_threshold || 0);
            return (
              <HqCard key={part.id} className="flex gap-3 p-4">
                <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl border border-border/40 bg-background/40 text-2xl">
                  {part.photo_url ? (
                    <img src={assetUrl(part.photo_url)} alt={part.name} className="h-full w-full object-cover" />
                  ) : (
                    <span aria-hidden="true">📦</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="break-words font-display text-sm font-bold">{part.name}</h3>
                      <div className="mt-0.5 font-display text-[9px] uppercase tracking-wider text-muted-foreground">
                        {part.category || "general"}
                      </div>
                    </div>
                    <RowButtons onEdit={() => openEdit(part)} onRemove={() => void remove(part)} />
                  </div>
                  <div className={`mt-1.5 text-sm font-semibold ${low ? "text-destructive" : "text-primary"}`}>
                    Qty: {part.quantity ?? 0}
                    {low && <span className="ml-1.5 text-[10px] font-normal uppercase text-destructive">Low stock</span>}
                  </div>
                  {part.part_number && <div className="mt-0.5 text-[11px] text-muted-foreground">Part #{part.part_number}</div>}
                  {part.location && <div className="text-[11px] text-muted-foreground">Location: {part.location}</div>}
                  {part.notes && <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{part.notes}</p>}
                </div>
              </HqCard>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit Part" : "New Part"}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input
              className="hq-input"
              value={form.name || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            />
          </Field>
          <Field label="Category" hint="structural, motor, sensor, wheels, general...">
            <input
              className="hq-input"
              value={form.category || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
            />
          </Field>
          <Field label="Quantity">
            <input
              type="number"
              className="hq-input"
              value={form.quantity ?? 0}
              onChange={(event) => setForm((prev) => ({ ...prev, quantity: event.target.value }))}
            />
          </Field>
          <Field label="Low stock threshold" hint="Warn when quantity reaches this number. 0 turns it off.">
            <input
              type="number"
              className="hq-input"
              value={form.low_stock_threshold ?? 0}
              onChange={(event) => setForm((prev) => ({ ...prev, low_stock_threshold: event.target.value }))}
            />
          </Field>
          <Field label="Part number">
            <input
              className="hq-input"
              value={form.part_number || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, part_number: event.target.value }))}
            />
          </Field>
          <Field label="Location">
            <input
              className="hq-input"
              value={form.location || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
            />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={3}
              value={form.notes || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <ImageField
              label="Photo"
              value={form.photo_url || ""}
              onChange={(url) => setForm((prev) => ({ ...prev, photo_url: url }))}
              folder="parts"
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
// Budget
// ---------------------------------------------------------------------------
function csvCell(value: unknown) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function BudgetEditPage() {
  const { data, createRow, updateRow, deleteRow } = useHqData();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Row>({});
  const [filter, setFilter] = useState("all");
  if (!data) return null;

  const entries = data.budget_entries || [];
  const totalSpent = entries.reduce((sum, row) => sum + Number(row.total_cost || 0), 0);
  const monthPrefix = new Date().toISOString().slice(0, 7);
  const thisMonth = entries
    .filter((row) => String(row.purchase_date || "").startsWith(monthPrefix))
    .reduce((sum, row) => sum + Number(row.total_cost || 0), 0);
  const categoryTotals = new Map<string, number>();
  for (const row of entries) {
    const key = row.category || "Other";
    categoryTotals.set(key, (categoryTotals.get(key) || 0) + Number(row.total_cost || 0));
  }
  const sortedCategories = [...categoryTotals.entries()].sort((a, b) => b[1] - a[1]);
  const categories = sortedCategories.map(([name]) => name);
  const maxCategory = sortedCategories[0]?.[1] || 1;
  const visible = entries
    .filter((row) => (filter === "all" ? true : (row.category || "Other") === filter))
    .sort(
      (a, b) =>
        String(b.purchase_date || "").localeCompare(String(a.purchase_date || "")) ||
        String(b.created_at || "").localeCompare(String(a.created_at || "")),
    );

  function openNew() {
    setForm({
      item: "",
      purchase_date: todayInput(),
      category: "Parts",
      vendor: "",
      quantity: 1,
      unit_cost: 0,
      total_cost: 0,
      funding_source: "",
      notes: "",
      added_by: "",
      receipt_url: "",
    });
    setOpen(true);
  }

  function openEdit(row: Row) {
    setForm({
      ...row,
      purchase_date: row.purchase_date || "",
      vendor: row.vendor || "",
      funding_source: row.funding_source || "",
      notes: row.notes || "",
      added_by: row.added_by || "",
      receipt_url: row.receipt_url || "",
    });
    setOpen(true);
  }

  function setNumberField(field: "quantity" | "unit_cost" | "total_cost", value: string) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field !== "total_cost") {
        const qty = Number(field === "quantity" ? value : next.quantity || 0);
        const unit = Number(field === "unit_cost" ? value : next.unit_cost || 0);
        next.total_cost = Number((qty * unit).toFixed(2));
      }
      return next;
    });
  }

  async function save() {
    if (!String(form.item || "").trim()) return;
    const quantity = Number(form.quantity || 0);
    const unitCost = Number(form.unit_cost || 0);
    const payload = {
      item: String(form.item).trim(),
      purchase_date: form.purchase_date || null,
      category: form.category || "Other",
      vendor: form.vendor || null,
      quantity,
      unit_cost: unitCost,
      total_cost: form.total_cost === "" || form.total_cost === null || form.total_cost === undefined
        ? Number((quantity * unitCost).toFixed(2))
        : Number(form.total_cost),
      funding_source: form.funding_source || null,
      notes: form.notes || null,
      added_by: form.added_by || null,
      receipt_url: form.receipt_url || null,
    };
    try {
      if (form.id) await updateRow("budget_entries", form.id, payload);
      else await createRow("budget_entries", payload);
      setOpen(false);
    } catch {
      // Keep modal open.
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete expense "${row.item}"?`)) return;
    try {
      await deleteRow("budget_entries", row.id);
    } catch {
      // Toast shown.
    }
  }

  function downloadCsv() {
    const headers = ["purchase_date", "item", "category", "vendor", "quantity", "unit_cost", "total_cost", "funding_source", "notes", "added_by"];
    const lines = [headers.join(",")];
    for (const row of visible) lines.push(headers.map((key) => csvCell(row[key])).join(","));
    downloadBlob(`peak-circuit-breakers-budget-${todayInput()}.csv`, lines.join("\n"), "text/csv;charset=utf-8");
  }

  return (
    <>
      <HqHeader
        title="Money Spent"
        subtitle="Track every purchase, receipt, and funding source."
        actions={
          <>
            <HqButton variant="secondary" onClick={downloadCsv}>
              <Download size={14} aria-hidden="true" /> Download CSV
            </HqButton>
            <HqButton onClick={openNew}>
              <Plus size={15} aria-hidden="true" /> Log Expense
            </HqButton>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <HqCard className="p-5">
          <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">Total Spent</div>
          <div className="mt-1 font-display text-3xl font-bold text-primary">{formatMoney(totalSpent)}</div>
        </HqCard>
        <HqCard className="p-5">
          <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">This Month</div>
          <div className="mt-1 font-display text-3xl font-bold">{formatMoney(thisMonth)}</div>
        </HqCard>
        <HqCard className="p-5">
          <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">Purchases</div>
          <div className="mt-1 font-display text-3xl font-bold">{entries.length}</div>
        </HqCard>
      </div>

      {sortedCategories.length > 0 && (
        <HqCard className="mb-5 p-5">
          <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-[0.15em] text-muted-foreground">
            Spend by Category
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {sortedCategories.map(([name, total]) => (
              <div key={name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span>{name}</span>
                  <span className="text-muted-foreground">{formatMoney(total)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, (total / maxCategory) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </HqCard>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="font-display text-[10px] uppercase tracking-[0.15em] text-muted-foreground">Filter</span>
        <select className="hq-input w-auto min-w-[180px]" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState>No expenses logged yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {visible.map((row) => (
            <HqCard key={row.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-bold">{row.item}</h3>
                  <div className="mt-0.5 text-xs text-muted-foreground">
                    {[row.purchase_date, row.vendor, row.category].filter(Boolean).join(" · ")}
                  </div>
                  {row.notes && <p className="mt-1.5 whitespace-pre-line text-sm text-muted-foreground">{row.notes}</p>}
                  {row.funding_source && (
                    <div className="mt-1 text-xs text-muted-foreground">Funding: {row.funding_source}</div>
                  )}
                </div>
                <div className="flex items-start gap-3">
                  <div className="text-right">
                    <div className="font-display text-lg font-bold text-primary">{formatMoney(row.total_cost)}</div>
                    <div className="text-[11px] text-muted-foreground">
                      {row.quantity ?? 1} × {formatMoney(row.unit_cost)}
                    </div>
                  </div>
                  <RowButtons onEdit={() => openEdit(row)} onRemove={() => void remove(row)} />
                </div>
              </div>
            </HqCard>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={form.id ? "Edit Expense" : "Log Expense"} wide>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Item" className="sm:col-span-2">
            <input
              className="hq-input"
              value={form.item || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, item: event.target.value }))}
            />
          </Field>
          <Field label="Purchase date">
            <input
              type="date"
              className="hq-input"
              value={form.purchase_date || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, purchase_date: event.target.value }))}
            />
          </Field>
          <Field label="Category">
            <input
              className="hq-input"
              placeholder="Parts, Electronics, Registration..."
              value={form.category || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}
            />
          </Field>
          <Field label="Vendor">
            <input
              className="hq-input"
              value={form.vendor || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, vendor: event.target.value }))}
            />
          </Field>
          <Field label="Funding source">
            <input
              className="hq-input"
              value={form.funding_source || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, funding_source: event.target.value }))}
            />
          </Field>
          <Field label="Quantity">
            <input
              type="number"
              className="hq-input"
              value={form.quantity ?? 1}
              onChange={(event) => setNumberField("quantity", event.target.value)}
            />
          </Field>
          <Field label="Unit cost ($)">
            <input
              type="number"
              step="0.01"
              className="hq-input"
              value={form.unit_cost ?? 0}
              onChange={(event) => setNumberField("unit_cost", event.target.value)}
            />
          </Field>
          <Field label="Total cost ($)">
            <input
              type="number"
              step="0.01"
              className="hq-input"
              value={form.total_cost ?? 0}
              onChange={(event) => setNumberField("total_cost", event.target.value)}
            />
          </Field>
          <Field label="Added by">
            <input
              className="hq-input"
              value={form.added_by || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, added_by: event.target.value }))}
            />
          </Field>
          <Field label="Notes" className="sm:col-span-2">
            <textarea
              className="hq-input"
              rows={3}
              value={form.notes || ""}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
            />
          </Field>
          <div className="sm:col-span-2">
            <ImageField
              label="Receipt"
              value={form.receipt_url || ""}
              onChange={(url) => setForm((prev) => ({ ...prev, receipt_url: url }))}
              folder="receipts"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <HqButton variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </HqButton>
          <HqButton onClick={() => void save()} disabled={!String(form.item || "").trim()}>
            Save
          </HqButton>
        </div>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Telemetry CSV viewer
// ---------------------------------------------------------------------------
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      cell = "";
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
    } else if (ch !== "\r") cell += ch;
  }
  row.push(cell);
  if (row.some((value) => value.trim() !== "")) rows.push(row);
  return rows;
}

export function TelemetryPage() {
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      const text = await file.text();
      const parsed = parseCsv(text);
      if (parsed.length < 2) throw new Error("That CSV needs a header row and at least one data row.");
      setHeaders(parsed[0]);
      setRows(parsed.slice(1));
      setFileName(file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that CSV.");
      setHeaders([]);
      setRows([]);
      setFileName("");
    }
  }

  const numericColumns = useMemo(() => {
    if (rows.length === 0 || headers.length === 0) return 0;
    let count = 0;
    for (let col = 0; col < headers.length; col++) {
      const sample = rows.slice(0, 25).map((row) => row[col]);
      if (sample.some((value) => value !== "" && value !== undefined) && sample.every((value) => value === "" || value === undefined || !Number.isNaN(Number(value)))) {
        count++;
      }
    }
    return count;
  }, [headers, rows]);

  function reset() {
    setHeaders([]);
    setRows([]);
    setFileName("");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <>
      <HqHeader title="Robot Telemetry" subtitle="Upload an OpMode CSV log. Parsed in-browser, nothing stored." />

      <HqCard className="mb-5 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-xl bg-primary/15 text-primary">
              <FileSpreadsheet size={26} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">{fileName || "Choose an OpMode CSV log"}</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {fileName
                  ? `${rows.length} rows · ${headers.length} columns · ${numericColumns} numeric columns`
                  : "Export the log from the Robot Controller Console or Driver Station, then open it here."}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(event) => void onFile(event.target.files?.[0])}
            />
            <HqButton onClick={() => inputRef.current?.click()}>
              <Upload size={15} aria-hidden="true" /> {fileName ? "Choose another" : "Choose CSV"}
            </HqButton>
            {fileName && (
              <HqButton variant="secondary" onClick={reset}>
                Clear
              </HqButton>
            )}
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
      </HqCard>

      {rows.length === 0 ? (
        <EmptyState>
          No log loaded yet. Telemetry stays in this browser tab and is never uploaded or stored.
        </EmptyState>
      ) : (
        <HqCard className="overflow-hidden">
          <div className="hq-scroll max-h-[65vh] overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-secondary text-muted-foreground">
                <tr>
                  {headers.map((header, index) => (
                    <th key={`${header}-${index}`} className="whitespace-nowrap px-3 py-2.5 font-display text-[10px] uppercase tracking-wider">
                      {header || `Column ${index + 1}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 500).map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-t border-border/30 hover:bg-secondary/20">
                    {headers.map((_, colIndex) => (
                      <td key={colIndex} className="whitespace-nowrap px-3 py-2 font-mono text-muted-foreground">
                        {row[colIndex] ?? ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > 500 && (
            <div className="border-t border-border/40 px-4 py-2 text-xs text-muted-foreground">
              Showing the first 500 of {rows.length} rows.
            </div>
          )}
        </HqCard>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Splat Capture helper
// ---------------------------------------------------------------------------
export function SplatPage() {
  const { data, notify } = useHqData();
  const [photos, setPhotos] = useState<File[]>([]);
  const [zipping, setZipping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const modelUrl = data?.site_settings.find((row) => row.id === "robot_3d")?.value?.url || "";

  function addFiles(files: FileList | null) {
    if (!files) return;
    const next = [...photos];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      if (next.some((item) => item.name === file.name && item.size === file.size)) continue;
      next.push(file);
    }
    setPhotos(next);
  }

  async function downloadZip() {
    if (photos.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder("robot-photos");
      for (const photo of photos) folder?.file(photo.name, photo);
      zip.file(
        "README.txt",
        [
          "Peak Circuit Breakers — Gaussian splat capture bundle",
          `Photos: ${photos.length}`,
          "Train the photos with a Gaussian splat tool, then paste the hosted model URL in Team HQ -> Edit Robot.",
        ].join("\n"),
      );
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(`robot-splat-photos-${todayInput()}.zip`, blob, "application/zip");
      notify("Photo bundle downloaded");
    } catch {
      notify("Could not build the ZIP file.", "error");
    } finally {
      setZipping(false);
    }
  }

  return (
    <>
      <HqHeader
        title="Splat Capture"
        subtitle="Take or upload photos of the robot, bundle them, then train a Gaussian splat externally."
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <HqCard className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Camera size={18} className="text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">Photo Bundle</h2>
          </div>
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              addFiles(event.dataTransfer.files);
            }}
            className="rounded-2xl border border-dashed border-border/60 bg-background/30 p-6 text-center"
          >
            <ImagePlus className="mx-auto mb-3 text-primary" size={32} aria-hidden="true" />
            <p className="text-sm text-foreground">Drop robot photos here, or choose them from your device.</p>
            <p className="mt-1 text-xs text-muted-foreground">PNG, JPEG, or WebP · photos stay on this computer until you export the ZIP.</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => {
                addFiles(event.target.files);
                if (inputRef.current) inputRef.current.value = "";
              }}
            />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <HqButton onClick={() => inputRef.current?.click()}>
                <Upload size={15} aria-hidden="true" /> Choose Photos
              </HqButton>
              {photos.length > 0 && (
                <HqButton variant="secondary" onClick={() => setPhotos([])}>
                  Clear
                </HqButton>
              )}
            </div>
          </div>

          {photos.length > 0 && (
            <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-muted-foreground">
                  {photos.length} photo{photos.length === 1 ? "" : "s"} ready
                </span>
                <HqButton onClick={() => void downloadZip()} disabled={zipping}>
                  <Download size={15} aria-hidden="true" /> {zipping ? "Building ZIP..." : "Download Photo Bundle (.zip)"}
                </HqButton>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                {photos.map((photo, index) => (
                  <div key={`${photo.name}-${index}`} className="group relative aspect-square overflow-hidden rounded-lg border border-border/50 bg-secondary/40">
                    <img src={URL.createObjectURL(photo)} alt={photo.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== index))}
                      aria-label={`Remove ${photo.name}`}
                      className="absolute right-1 top-1 rounded-full bg-background/85 p-1 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-destructive"
                    >
                      <Trash2 size={11} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </HqCard>

        <div className="space-y-5">
          <HqCard className="p-5">
            <h2 className="mb-3 font-display text-lg font-bold">How it works</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Capture 60–150 photos slowly orbiting the robot at 2–3 heights.</li>
              <li>Keep the robot and lighting still between shots. Avoid blur.</li>
              <li>Drop the photos here and download the ZIP bundle.</li>
              <li>Train the photos with a Gaussian splat tool (Polycam, Luma, KIRI, or similar).</li>
              <li>Host the model file and paste its public URL in Edit Robot.</li>
            </ol>
          </HqCard>
          <HqCard className="p-5">
            <div className="mb-2 flex items-center gap-2">
              <Orbit size={17} className="text-primary" aria-hidden="true" />
              <h2 className="font-display text-base font-bold">Current 3D model</h2>
            </div>
            {modelUrl ? (
              <>
                <p className="break-all text-sm text-muted-foreground">{modelUrl}</p>
                <Link to="/hq/robot" className="mt-3 inline-block text-sm text-primary hover:underline">
                  Change in Edit Robot →
                </Link>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No 3D model URL is set.{" "}
                <Link to="/hq/robot" className="text-primary hover:underline">
                  Add one in Edit Robot
                </Link>
                .
              </p>
            )}
          </HqCard>
        </div>
      </div>
    </>
  );
}
