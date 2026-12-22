import { useContent } from "../context/ContentContext";
import { usePageMeta } from "../hooks/usePageMeta";

export function RecordPage() {
  const { data } = useContent();
  const results = data.match_results || [];
  const wins = results.filter((row) => row.result === "W").length;
  const losses = results.filter((row) => row.result === "L").length;
  const ties = results.filter((row) => row.result === "T").length;
  const totalRp = results.reduce((sum, row) => sum + Number(row.rp || 0), 0).toFixed(1);
  usePageMeta("Season Record | Peak Circuit Breakers", "Match-by-match results for our FTC season.");

  const stat = (label: string, value: string | number, accent = false) => (
    <div className="rounded-lg border border-border/50 bg-card-gradient px-5 py-3 shadow-sm">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className={`font-display text-3xl ${accent ? "text-primary" : ""}`}>{value}</div>
    </div>
  );

  return (
    <div className="container pb-20 pt-12">
      <h1 className="mb-3 font-display text-5xl font-bold">
        Season <span className="text-gradient">Record</span>
      </h1>
      <div className="mb-10 flex flex-wrap gap-3">
        {stat("Wins", wins, true)}
        {stat("Losses", losses)}
        {stat("Ties", ties)}
        {stat("Total RP", totalRp, true)}
      </div>

      {results.length === 0 ? (
        <p className="text-muted-foreground">No match results logged yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full overflow-hidden rounded-lg border border-border/40 text-sm">
            <thead className="bg-secondary/30">
              <tr>
                {["Event", "Match", "Alliance", "Score", "Result", "RP"].map((heading) => (
                  <th key={heading} className="p-3 text-left">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map((row) => (
                <tr key={row.id} className="border-t border-border/30 hover:bg-secondary/20">
                  <td className="p-3">{row.event_label}</td>
                  <td className="p-3 font-mono">{row.match_number}</td>
                  <td className="p-3 text-xs uppercase">
                    <span className={row.our_alliance === "red" ? "text-red-400" : "text-blue-400"}>
                      {row.our_alliance}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="text-red-400">{row.red_score}</span>
                    <span className="mx-1 text-muted-foreground">–</span>
                    <span className="text-blue-400">{row.blue_score}</span>
                  </td>
                  <td className="p-3">
                    <span
                      className={
                        row.result === "W"
                          ? "font-display font-bold text-primary"
                          : row.result === "L"
                            ? "font-display font-bold text-destructive"
                            : "font-display font-bold text-yellow-500"
                      }
                    >
                      {row.result}
                    </span>
                  </td>
                  <td className="p-3">{row.rp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
