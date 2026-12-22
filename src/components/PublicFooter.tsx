import { ExternalLink } from "lucide-react";
import teamLogo from "../assets/images/team-logo.png";

const PORTFOLIO_URL =
  "https://docs.google.com/document/d/1PAnv_8Dbi4ZahzUzMNTZajmKl6I5Q6r44XrikARhcpw/edit?usp=sharing";

export function PublicFooter() {
  return (
    <footer className="border-t border-border/50 bg-card/50 py-12">
      <div className="container">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <img src={teamLogo} alt="Peak Circuit Breakers Logo" className="h-10 w-auto" />
            <div className="flex flex-col">
              <span className="font-display font-semibold text-foreground">Peak Circuit Breakers</span>
              <span className="text-sm text-muted-foreground">FTC Team #32174</span>
            </div>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Proudly sponsored by the WATC Program at UAFS</p>
            <p className="mt-1 text-xs text-muted-foreground">
              © {new Date().getFullYear()} Peak Circuit Breakers. All rights reserved.
            </p>
          </div>
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-display text-sm text-primary hover:underline"
          >
            Engineering Portfolio <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
