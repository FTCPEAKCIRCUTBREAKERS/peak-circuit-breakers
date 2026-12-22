import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PublicNav } from "./PublicNav";
import { PublicFooter } from "./PublicFooter";

export function PublicShell() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-background">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-[400px] w-[90vw] max-w-[1200px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[120px] sm:h-[600px] sm:blur-[160px]" />
        <div className="absolute bottom-0 right-0 h-[70vw] max-h-[700px] w-[70vw] max-w-[700px] rounded-full bg-primary/[0.04] blur-[140px] sm:blur-[180px]" />
      </div>
      <div
        className="fixed inset-x-0 top-0 z-[60] h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-70"
        aria-hidden="true"
      />
      <PublicNav />
      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1 pt-16 focus:outline-none sm:pt-20">
        <Outlet />
      </main>
      <div className="relative z-10">
        <PublicFooter />
      </div>
    </div>
  );
}
