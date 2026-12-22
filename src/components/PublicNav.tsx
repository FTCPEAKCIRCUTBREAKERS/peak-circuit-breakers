import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, Moon, Shield, Sun, X } from "lucide-react";
import { useTheme } from "../theme";
import { cn } from "../lib/utils";
import teamLogo from "../assets/images/team-logo.png";

const primary = [
  { name: "Home", path: "/" },
  { name: "Team", path: "/team" },
  { name: "Robot", path: "/robot" },
  { name: "Coding", path: "/coding" },
];

const groups = [
  {
    name: "Season",
    items: [
      { name: "Schedule", path: "/schedule" },
      { name: "Match Record", path: "/record" },
      { name: "Build Log", path: "/build-log" },
      { name: "Journal", path: "/journal" },
      { name: "Past Seasons", path: "/seasons" },
    ],
  },
  {
    name: "Team",
    items: [
      { name: "Awards", path: "/awards" },
      { name: "Gallery", path: "/gallery" },
      { name: "Alumni", path: "/alumni" },
    ],
  },
];

const allLinks = [...primary, ...groups.flatMap((group) => group.items)];

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-card/60 text-foreground transition hover:border-primary/60 hover:text-primary",
        className,
      )}
    >
      {dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  );
}

export function PublicNav() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const menuAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    const onDown = (event: MouseEvent) => {
      if (menuAreaRef.current && !menuAreaRef.current.contains(event.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const isActive = (path: string) => location.pathname === path;
  const isGroupActive = (group: (typeof groups)[number]) =>
    group.items.some((item) => isActive(item.path)) ||
    (group.name === "Season" && location.pathname.startsWith("/journal/"));
  const solid = scrolled || mobileOpen;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only-focusable fixed left-2 top-2 z-[100] rounded bg-primary px-3 py-2 font-display text-xs text-primary-foreground"
      >
        Skip to main content
      </a>
      <nav
        aria-label="Primary"
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          solid
            ? "border-b border-border/50 bg-background/80 backdrop-blur-2xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="container">
          <div className="flex h-16 items-center justify-between gap-3 sm:h-20 sm:gap-6">
            <Link to="/" className="group flex min-w-0 shrink-0 items-center gap-2 sm:gap-3" aria-label="Peak Circuit Breakers home">
              <div className="relative shrink-0">
                <img src={teamLogo} alt="" className="h-9 w-auto sm:h-11" />
                <div
                  className="absolute -inset-1 rounded-full bg-primary/30 opacity-0 blur-lg transition-opacity duration-500 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </div>
              <div className="hidden min-w-0 flex-col leading-tight xs:flex">
                <span className="truncate font-display text-[13px] font-bold tracking-tight text-foreground sm:text-[15px]">
                  PEAK <span className="text-gradient">CIRCUIT BREAKERS</span>
                </span>
                <span className="hidden items-center gap-1.5 font-display text-[10px] uppercase tracking-[0.2em] text-primary/80 sm:flex">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-primary" aria-hidden="true" />
                  Live · BIOBUZZ
                </span>
              </div>
            </Link>

            <div
              ref={menuAreaRef}
              className="hidden items-center gap-1 rounded-full border border-border/60 bg-card/60 p-1.5 backdrop-blur-xl lg:flex"
            >
              {primary.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  className={cn(
                    "rounded-full px-3.5 py-2 font-display text-[11px] uppercase tracking-wider transition-all duration-300",
                    isActive(item.path)
                      ? "glow bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.name}
                </NavLink>
              ))}
              {groups.map((group) => {
                const open = openMenu === group.name;
                const active = isGroupActive(group);
                return (
                  <div key={group.name} className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenMenu(open ? null : group.name)}
                      aria-expanded={open}
                      aria-haspopup="menu"
                      className={cn(
                        "flex items-center gap-1 rounded-full px-3.5 py-2 font-display text-[11px] uppercase tracking-wider transition-all duration-300",
                        active || open ? "bg-secondary/70 text-foreground" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {group.name}
                      <ChevronDown size={12} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
                    </button>
                    {open && (
                      <div
                        role="menu"
                        className="animate-slide-up absolute right-0 mt-2 w-56 rounded-2xl border border-border/60 bg-card/95 p-2 shadow-2xl backdrop-blur-2xl"
                      >
                        {group.items.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            role="menuitem"
                            aria-current={isActive(item.path) ? "page" : undefined}
                            className={cn(
                              "block rounded-lg px-3 py-2 font-display text-xs uppercase tracking-wider transition",
                              isActive(item.path)
                                ? "bg-primary/20 text-primary"
                                : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                            )}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                to="/hq"
                aria-current={location.pathname.startsWith("/hq") ? "page" : undefined}
                className={cn(
                  "hidden items-center gap-1.5 rounded-full border px-3.5 py-2 font-display text-[11px] uppercase tracking-wider transition-all duration-300 sm:inline-flex",
                  location.pathname.startsWith("/hq")
                    ? "glow border-primary bg-primary text-primary-foreground"
                    : "border-primary/40 text-primary hover:bg-primary/10",
                )}
              >
                <Shield size={12} aria-hidden="true" />
                HQ
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((open) => !open)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                className="rounded-lg border border-border/60 bg-card/60 p-2 text-foreground lg:hidden"
              >
                {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div
              id="mobile-nav"
              className="animate-slide-up max-h-[75vh] overflow-y-auto border-t border-border/50 pb-6 pt-2 lg:hidden"
            >
              <div className="grid grid-cols-2 gap-2 pt-4 sm:grid-cols-3">
                {allLinks.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={isActive(item.path) ? "page" : undefined}
                    className={cn(
                      "rounded-xl px-3 py-2.5 text-center font-display text-[11px] uppercase tracking-wider transition",
                      isActive(item.path)
                        ? "glow bg-primary text-primary-foreground"
                        : "border border-border/50 bg-card/60 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {item.name}
                  </Link>
                ))}
                <Link
                  to="/hq"
                  className={cn(
                    "col-span-2 flex items-center justify-center gap-2 rounded-xl border px-3 py-3 font-display text-xs uppercase tracking-wider sm:col-span-3",
                    location.pathname.startsWith("/hq")
                      ? "glow border-primary bg-primary text-primary-foreground"
                      : "border-primary/40 bg-primary/5 text-primary",
                  )}
                >
                  <Shield size={14} aria-hidden="true" />
                  Team HQ
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </>
  );
}
