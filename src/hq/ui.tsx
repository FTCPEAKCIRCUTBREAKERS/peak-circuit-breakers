import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ImagePlus, Loader2, X } from "lucide-react";
import { cn, assetUrl } from "../lib/utils";
import { useHqData } from "./HqDataContext";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

export function HqButton({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-display font-semibold transition disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm",
        variant === "primary" && "glow bg-primary text-primary-foreground hover:glow-strong",
        variant === "secondary" && "border border-border/60 bg-card/60 text-foreground hover:border-primary/50",
        variant === "ghost" && "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
        variant === "danger" && "border border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function HqHeader({
  title,
  subtitle,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground md:text-4xl">{title}</h1>
        {subtitle && <div className="mt-1.5 max-w-2xl text-sm text-muted-foreground md:text-base">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function HqCard({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn("rounded-2xl border border-border/50 bg-card-gradient shadow-sm", className)}
    >
      {children}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-start justify-center overflow-y-auto bg-black/65 p-4 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "animate-enter my-auto w-full rounded-2xl border border-border/70 bg-card p-5 shadow-2xl sm:p-6",
          wide ? "max-w-3xl" : "max-w-xl",
        )}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg border border-border/60 bg-card/60 p-1.5 text-muted-foreground transition hover:text-foreground"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="hq-label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-[hsl(var(--primary))]"
      />
      {label}
    </label>
  );
}

export function TagPicker({
  tags,
  value,
  onChange,
}: {
  tags: any[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const selected = new Set(value || []);
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => {
        const active = selected.has(tag.id);
        return (
          <button
            key={tag.id}
            type="button"
            onClick={() => {
              const next = new Set(selected);
              if (next.has(tag.id)) next.delete(tag.id);
              else next.add(tag.id);
              onChange([...next]);
            }}
            className="rounded-full border px-2.5 py-1 font-display text-[10px] uppercase tracking-wider transition"
            style={
              active
                ? { backgroundColor: `${tag.color}28`, color: tag.color, borderColor: tag.color }
                : { borderColor: "hsl(var(--border) / 0.6)", color: "hsl(var(--muted-foreground))" }
            }
          >
            {tag.name}
          </button>
        );
      })}
    </div>
  );
}

export function TagBadge({ tag }: { tag: any }) {
  return (
    <span
      className="rounded-full px-2 py-0.5 font-display text-[10px] uppercase tracking-wider"
      style={{ backgroundColor: `${tag.color}28`, color: tag.color }}
    >
      {tag.name}
    </span>
  );
}

export function ImageField({
  label = "Photo",
  value,
  onChange,
  folder,
  placeholder = "Paste an image URL or upload a file",
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  placeholder?: string;
}) {
  const { uploadImage, notify } = useHqData();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, folder);
      onChange(url);
      notify("Image uploaded");
    } catch {
      // The provider already showed the error.
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="hq-label">{label}</span>
      <div className="flex gap-2">
        <input
          className="hq-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
        />
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={(event) => void onFile(event.target.files?.[0])}
        />
        <HqButton variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} aria-hidden="true" />}
          Upload
        </HqButton>
      </div>
      {value && (
        <img
          src={assetUrl(value)}
          alt="Preview"
          className="mt-2 h-20 w-28 rounded-lg border border-border/50 object-cover"
        />
      )}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border/60 bg-card/40 px-6 py-10 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}

export function Spinner({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center">
      <div className="flex flex-col items-center gap-3 text-muted-foreground">
        <Loader2 size={28} className="animate-spin text-primary" />
        <span className="text-sm">{label}</span>
      </div>
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className="inline-flex items-center gap-2 text-sm text-foreground"
    >
      <span
        className={cn(
          "relative inline-flex h-5 w-9 items-center rounded-full border transition",
          checked ? "border-primary bg-primary/80" : "border-border/70 bg-secondary",
        )}
      >
        <span
          className={cn(
            "inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition",
            checked ? "translate-x-[18px]" : "translate-x-[3px]",
          )}
        />
      </span>
      {label}
    </button>
  );
}
