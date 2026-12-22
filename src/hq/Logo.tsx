import { Link } from "react-router-dom";
import teamLogo from "../assets/images/team-logo.png";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/hq" className="flex items-center gap-2.5" aria-label="Team HQ home">
      <img src={teamLogo} alt="" className={compact ? "h-9 w-auto" : "h-10 w-auto"} />
      <span className="flex flex-col leading-tight">
        <span className="font-display text-sm font-bold tracking-wide text-foreground">
          TEAM <span className="text-gradient">HQ</span>
        </span>
        <span className="font-display text-[9px] uppercase tracking-[0.18em] text-muted-foreground">#32174</span>
      </span>
    </Link>
  );
}
