import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  Activity,
  BookOpen,
  Bot,
  CalendarDays,
  Code2,
  DollarSign,
  ExternalLink,
  Eye,
  GraduationCap,
  Hammer,
  Handshake,
  HeartHandshake,
  HelpCircle,
  Home,
  Image,
  LayoutDashboard,
  ListChecks,
  ListOrdered,
  LogOut,
  Menu,
  Newspaper,
  Orbit,
  Package,
  Shield,
  Trophy,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "./Logo";
import { HqAuthProvider, useHqAuth } from "./HqAuthContext";
import { HqDataProvider, useHqData } from "./HqDataContext";
import { Spinner } from "./ui";
import { cn } from "../lib/utils";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ to: "/hq", label: "Dashboard", icon: LayoutDashboard, end: true }],
  },
  {
    label: "Plan & Build",
    items: [
      { to: "/hq/tasks", label: "Tasks", icon: ListChecks },
      { to: "/hq/meetings", label: "Meetings", icon: BookOpen },
      { to: "/hq/schedule", label: "Schedule", icon: CalendarDays },
      { to: "/hq/results", label: "Match Results", icon: ListOrdered },
      { to: "/hq/build-log", label: "Build Log", icon: Hammer },
    ],
  },
  {
    label: "Team & Robot",
    items: [
      { to: "/hq/team", label: "Edit Team", icon: Users },
      { to: "/hq/robot", label: "Edit Robot", icon: Bot },
      { to: "/hq/programs", label: "Code Library", icon: Code2 },
    ],
  },
  {
    label: "Public Pages",
    items: [
      { to: "/hq/home", label: "Edit Home", icon: Home },
      { to: "/hq/awards", label: "Awards", icon: Trophy },
      { to: "/hq/gallery", label: "Gallery", icon: Image },
      { to: "/hq/journal", label: "Journal", icon: Newspaper },
      { to: "/hq/outreach", label: "Outreach", icon: HeartHandshake },
      { to: "/hq/alumni", label: "Alumni", icon: GraduationCap },
    ],
  },
  {
    label: "Tools",
    items: [
      { to: "/hq/alliance", label: "Alliance Board", icon: Handshake },
      { to: "/hq/scouting", label: "Scouting", icon: Eye },
      { to: "/hq/telemetry", label: "Telemetry", icon: Activity },
      { to: "/hq/judge-qa", label: "Judge Q&A", icon: HelpCircle },
      { to: "/hq/parts", label: "Parts Inventory", icon: Package },
      { to: "/hq/budget", label: "Budget", icon: DollarSign },
      { to: "/hq/splat", label: "Splat Capture", icon: Orbit },
      { to: "/hq/exec", label: "Executive", icon: Shield },
    ],
  },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { session, signOut } = useHqAuth();
  const { data } = useHqData();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border/50 px-4 py-4">
        <Logo />
      </div>
      <div className="hq-scroll flex-1 overflow-y-auto px-3 py-4">
        <nav aria-label="Team HQ">
          {groups.map((group) => (
            <div key={group.label} className="mb-5">
              <div className="mb-1.5 px-3 font-display text-[9px] uppercase tracking-[0.2em] text-muted-foreground/70">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const count =
                    item.to === "/hq/tasks"
                      ? (data?.tasks || []).filter((t) => t.status !== "done").length
                      : item.to === "/hq/parts"
                        ? (data?.parts_inventory || []).filter((p) => Number(p.quantity) <= Number(p.low_stock_threshold || 0)).length
                        : 0;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition",
                          isActive
                            ? "bg-primary/15 font-medium text-primary"
                            : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                        )
                      }
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span className="flex-1">{item.label}</span>
                      {count > 0 && (
                        <span className="rounded-full bg-primary/15 px-1.5 py-0.5 font-display text-[9px] text-primary">
                          {count}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-border/50 p-3">
        <div className="mb-2 rounded-lg bg-secondary/40 px-3 py-2">
          <div className="font-display text-[9px] uppercase tracking-[0.18em] text-muted-foreground">Signed in as</div>
          <div className="truncate text-sm font-semibold text-foreground">{session?.member_name}</div>
          {session?.is_exec && <div className="mt-0.5 font-display text-[9px] uppercase tracking-wider text-primary">Executive</div>}
        </div>
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-secondary/60 hover:text-foreground"
        >
          <ExternalLink size={14} aria-hidden="true" /> Public site
        </Link>
        <button
          type="button"
          onClick={() => void signOut()}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut size={14} aria-hidden="true" /> Sign out
        </button>
      </div>
    </div>
  );
}

function HqShell() {
  const { session, loading } = useHqAuth();
  if (loading) return <Spinner label="Opening Team HQ..." />;
  if (!session) return <Navigate to="/hq/login" replace />;
  return (
    <HqDataProvider>
      <HqFrame />
    </HqDataProvider>
  );
}

function HqFrame() {
  const { loading, error, data, reload } = useHqData();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
      <div className="min-h-screen bg-background">
        <div
          className="pointer-events-none fixed inset-0 z-0"
          aria-hidden="true"
        >
          <div className="absolute left-1/2 top-0 h-[420px] w-[80vw] max-w-[1000px] -translate-x-1/2 rounded-full bg-primary/[0.06] blur-[140px]" />
        </div>

        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 border-r border-border/50 bg-card/50 backdrop-blur-xl lg:block">
          <SidebarContent />
        </aside>

        {drawerOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
            <aside className="animate-enter absolute inset-y-0 left-0 w-64 border-r border-border/60 bg-card shadow-2xl">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-4 rounded-lg border border-border/60 p-1.5 text-muted-foreground"
              >
                <X size={16} aria-hidden="true" />
              </button>
              <SidebarContent onNavigate={() => setDrawerOpen(false)} />
            </aside>
          </div>
        )}

        <div className="relative z-10 lg:pl-60">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/50 bg-background/80 px-4 backdrop-blur-xl lg:hidden">
            <Logo compact />
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-border/60 bg-card/60 p-2 text-foreground"
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </header>
          <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            {loading && !data ? (
              <Spinner label="Loading Team HQ data..." />
            ) : error && !data ? (
              <div className="mx-auto mt-6 max-w-lg rounded-2xl border border-destructive/40 bg-card p-6 text-center">
                <h2 className="font-display text-lg font-bold">Team HQ could not load</h2>
                <p className="mt-2 text-sm text-muted-foreground">{error}</p>
                <button
                  type="button"
                  onClick={() => void reload()}
                  className="mt-4 rounded-lg bg-primary px-4 py-2 font-display text-sm font-semibold text-primary-foreground"
                >
                  Try again
                </button>
              </div>
            ) : (
              <Outlet />
            )}
          </main>
        </div>
      </div>
  );
}

/** Router layout: providers wrap the shell, and each page also waits for data. */
export function HqLayout() {
  return (
    <HqAuthProvider>
      <HqShell />
    </HqAuthProvider>
  );
}

export function HqPageGuard({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
