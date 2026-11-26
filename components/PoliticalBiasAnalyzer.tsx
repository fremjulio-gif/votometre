"use client";

import { useMemo, useState } from "react";
import { StatPoint } from "@/lib/stats";
import { formaterPct, formaterPoints } from "@/lib/metrics";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Scale,
  ArrowUpRight,
  ChevronRight,
  Info,
  Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";

type PeriodKey = "recent" | "all" | "historic";
type BlocKey =
  | "Gauche & Écologistes"
  | "Extrême droite"
  | "Bloc central"
  | "Droite républicaine";

interface PoliticalBiasAnalyzerProps {
  allPoints: StatPoint[];
}

const BLOC_META: Record<
  BlocKey,
  {
    color: string;
    darkReadableColor: string;
    pillClass: string;
    shortDesc: string;
  }
> = {
  "Gauche & Écologistes": {
    color: "#E11D48",
    darkReadableColor: "#FB7185",
    pillClass:
      "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    shortDesc: "LFI, PS, Place publique, Écologistes, PCF & DVG",
  },
  "Extrême droite": {
    color: "#1E3A5F",
    darkReadableColor: "#60A5FA",
    pillClass:
      "bg-slate-500/10 text-slate-700 dark:text-sky-300 border-slate-500/20",
    shortDesc: "RN, ex-FN, Reconquête & listes alliées",
  },
  "Bloc central": {
    color: "#F59E0B",
    darkReadableColor: "#FBBF24",
    pillClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
    shortDesc: "Renaissance / LREM, MoDem, Horizons & DVC",
  },
  "Droite républicaine": {
    color: "#2563EB",
    darkReadableColor: "#60A5FA",
    pillClass:
      "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    shortDesc: "LR, ex-UMP, UDI & DVD",
  },
};

function classifyPoliticalBloc(
  famille?: string,
  parti?: string,
  nom?: string
): BlocKey | "Divers" {
  const s = `${famille || ""} ${parti || ""} ${nom || ""}`.toUpperCase();
  if (
    s.includes("RASSEMBLEMENT NATIONAL") ||
    s.includes("FRONT NATIONAL") ||
    s.includes("RECONQU") ||
    s.includes("ZEMMOUR") ||
    s.includes("LE PEN") ||
    s.includes("ALLISIO") ||
    s.includes("BARDELLA") ||
    s.includes("EXTRÊME DROITE")
  ) {
    return "Extrême droite";
  }
  if (
    s.includes("GAUCHE") ||
    s.includes("NFP") ||
    s.includes("NUPES") ||
    s.includes("LFI") ||
    s.includes("MÉLENCHON") ||
    s.includes("MELENCHON") ||
    s.includes("PCF") ||
    s.includes("COMMUNISTE") ||
    s.includes("ÉCOLOG") ||
    s.includes("ECOLOG") ||
    s.includes("VERTS") ||
    s.includes("SOCIALISTE") ||
    s.includes("GLUCKSMANN") ||
    s.includes("PAYAN") ||
    s.includes("GRÉGOIRE") ||
    s.includes("DOUCET") ||
    s.includes("CHIKIROU") ||
    s.includes("LECOQ") ||
    s.includes("MAYER-ROSSIGNOL") ||
    s.includes("MARBOT") ||
    s.includes("PS") ||
    s.includes("DVG") ||
    s.includes("JADOT") ||
    s.includes("HAMON") ||
    s.includes("HOLLANDE") ||
    s.includes("ROYAL") ||
    s.includes("JOSPIN")
  ) {
    return "Gauche & Écologistes";
  }
  if (
    s.includes("CENTR") ||
    s.includes("MACRON") ||
    s.includes("LREM") ||
    s.includes("ENS") ||
    s.includes("MODEM") ||
    s.includes("BAYROU") ||
    s.includes("HOR") ||
    s.includes("PHILIPPE") ||
    s.includes("HAYER") ||
    s.includes("DVC") ||
    s.includes("LOISEAU")
  ) {
    return "Bloc central";
  }
  if (
    s.includes("DROITE") ||
    s.includes("UMP") ||
    s.includes("LR") ||
    s.includes("RÉPUBLICAIN") ||
    s.includes("DATI") ||
    s.includes("AULAS") ||
    s.includes("FILLON") ||
    s.includes("SARKOZY") ||
    s.includes("CHIRAC") ||
    s.includes("PÉCRESSE") ||
    s.includes("BELLAMY") ||
    s.includes("DVD")
  ) {
    return "Droite républicaine";
  }
  return "Divers";
}

function formatScrutinLabel(slug: string, type?: string): string {
  if (!slug) return "";
  if (slug.startsWith("presi-")) {
    const [, yr, t] = slug.split("-");
    return `Présidentielle ${yr} (${t?.toUpperCase()})`;
  }
  if (slug.startsWith("euro-")) {
    const [, yr] = slug.split("-");
    return `Européennes ${yr}`;
  }
  if (slug.startsWith("muni-")) {
    const parts = slug.split("-");
    const t = parts[parts.length - 1]?.toUpperCase();
    const city = parts.slice(2, -1).join(" ");
    const cityCap = city.charAt(0).toUpperCase() + city.slice(1);
    return `Municipales ${parts[1]} · ${cityCap} (${t})`;
  }
  return `${type || ""} ${slug}`;
}

export function PoliticalBiasAnalyzer({ allPoints }: PoliticalBiasAnalyzerProps) {
  const [period, setPeriod] = useState<PeriodKey>("recent");
  const [selectedBloc, setSelectedBloc] = useState<BlocKey>("Extrême droite");

  // Filter strictly to percentage-of-votes elections (exclude Législatives seat-pct)
  const votePoints = useMemo(() => {
    return allPoints.filter((p) => {
      if (p.electionType === "LEGISLATIVE") return false;
      const annee = p.electionAnnee ?? 0;
      if (period === "recent") return annee >= 2017;
      if (period === "historic") return annee < 2017;
      return true;
    });
  }, [allPoints, period]);

  const blocStats = useMemo(() => {
    const blocs: BlocKey[] = [
      "Gauche & Écologistes",
      "Bloc central",
      "Droite républicaine",
      "Extrême droite",
    ];

    const grouped = new Map<BlocKey, StatPoint[]>();
    blocs.forEach((b) => grouped.set(b, []));

    for (const p of votePoints) {
      const bloc = classifyPoliticalBloc(p.famille, p.parti, p.nom);
      if (bloc !== "Divers") {
        grouped.get(bloc)!.push(p);
      }
    }

    return blocs
      .map((bloc) => {
        const pts = grouped.get(bloc) || [];
        const n = pts.length;
        const meanDelta =
          n > 0
            ? Math.round((pts.reduce((s, x) => s + x.delta, 0) / n) * 100) / 100
            : 0;
        const mae =
          n > 0
            ? Math.round(
                (pts.reduce((s, x) => s + x.absDelta, 0) / n) * 100
              ) / 100
            : 0;
        const underCount = pts.filter((x) => x.delta > 1.0).length;
        const overCount = pts.filter((x) => x.delta < -1.0).length;
        const withinCount = n - underCount - overCount;

        // Evidence list sorted by direction (most characteristic deviations first, then abs)
        const evidence = [...pts]
          .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
          .slice(0, 6);

        return {
          bloc,
          n,
          meanDelta,
          mae,
          underCount,
          overCount,
          withinCount,
          evidence,
        };
      })
      .sort((a, b) => b.meanDelta - a.meanDelta);
  }, [votePoints]);

  const mostUnderestimated = useMemo(() => {
    return [...blocStats].sort((a, b) => b.meanDelta - a.meanDelta)[0];
  }, [blocStats]);

  const mostOverestimated = useMemo(() => {
    return [...blocStats].sort((a, b) => a.meanDelta - b.meanDelta)[0];
  }, [blocStats]);

  const activeBlocData = useMemo(() => {
    return (
      blocStats.find((b) => b.bloc === selectedBloc) || blocStats[0]
    );
  }, [blocStats, selectedBloc]);

  const maxAbsMean = useMemo(() => {
    const max = Math.max(...blocStats.map((b) => Math.abs(b.meanDelta)), 1.6);
    return Math.ceil(max * 10) / 10 + 0.25;
  }, [blocStats]);

  return (
    <section id="biais-politiques" className="space-y-6 scroll-mt-24">
      {/* Header + iOS Segmented Control */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary border border-border text-[11px] font-semibold text-foreground/80">
            <Scale className="w-3.5 h-3.5 text-primary" />
            <span>Audit Empirique par Camp Politique</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-foreground">
            Qui les sondages sur-estiment-ils ou sous-estiment-ils ?
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Écart moyen constaté entre le score proclamé dans l'urne et la dernière prévision publiée ({votePoints.length} confrontations en % de voix, hors législatives traitées en sièges ci-dessous).
          </p>
        </div>

        {/* Apple Segmented Control */}
        <div className="inline-flex items-center p-1 rounded-full bg-secondary/90 border border-border/80 self-start lg:self-auto">
          {[
            { id: "recent", label: "2017 – 2026 (Récent)" },
            { id: "all", label: "2002 – 2026 (Global)" },
            { id: "historic", label: "2002 – 2014 (Historique)" },
          ].map((tab) => {
            const active = period === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setPeriod(tab.id as PeriodKey)}
                className="relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors z-10 whitespace-nowrap"
              >
                {active && (
                  <motion.div
                    layoutId="biasPeriodPill"
                    className="absolute inset-0 bg-card rounded-full shadow-sm border border-black/5 dark:border-white/10 -z-10"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span
                  className={
                    active
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2 Summary Apple Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card Left: Most Underestimated */}
        {mostUnderestimated && (
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setSelectedBloc(mostUnderestimated.bloc)}
            className="editorial-card p-6 text-left flex flex-col justify-between gap-4 group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Sous-estimé par les sondages
                </span>
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  {mostUnderestimated.bloc}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {BLOC_META[mostUnderestimated.bloc].shortDesc}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {mostUnderestimated.meanDelta >= 0 ? "+" : ""}
                  {mostUnderestimated.meanDelta.toFixed(2).replace(".", ",")} pt
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  biais moyen ({mostUnderestimated.n} mesures)
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                <strong className="text-foreground tabular-nums">
                  {mostUnderestimated.underCount}
                </strong>{" "}
                sous-estimations (&gt; +1 pt) contre{" "}
                <strong className="text-foreground tabular-nums">
                  {mostUnderestimated.overCount}
                </strong>{" "}
                sur-estimations
              </span>
              <span className="inline-flex items-center gap-1 text-primary font-semibold group-hover:translate-x-0.5 transition-transform">
                Voir les preuves <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.button>
        )}

        {/* Card Right: Most Overestimated */}
        {mostOverestimated && (
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setSelectedBloc(mostOverestimated.bloc)}
            className="editorial-card p-6 text-left flex flex-col justify-between gap-4 group cursor-pointer"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Sur-estimé dans les sondages
                </span>
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                  {mostOverestimated.bloc}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {BLOC_META[mostOverestimated.bloc].shortDesc}
                </p>
              </div>

              <div className="text-right shrink-0">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {mostOverestimated.meanDelta >= 0 ? "+" : ""}
                  {mostOverestimated.meanDelta.toFixed(2).replace(".", ",")} pt
                </span>
                <span className="block text-[11px] text-muted-foreground">
                  biais moyen ({mostOverestimated.n} mesures)
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                <strong className="text-foreground tabular-nums">
                  {mostOverestimated.overCount}
                </strong>{" "}
                sur-estimations (&lt; -1 pt) contre{" "}
                <strong className="text-foreground tabular-nums">
                  {mostOverestimated.underCount}
                </strong>{" "}
                sous-estimation{mostOverestimated.underCount > 1 ? "s" : ""}
              </span>
              <span className="inline-flex items-center gap-1 text-primary font-semibold group-hover:translate-x-0.5 transition-transform">
                Voir les preuves <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </motion.button>
        )}
      </div>

      {/* Main Split Bento: Interactive Diverging Chart + Selected Bloc Proof Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 cols: Diverging Axis across all 4 Blocs */}
        <div className="lg:col-span-7 editorial-card p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
              Biais directionnel moyen par famille politique
            </h3>
            <p className="text-xs text-muted-foreground">
              Cliquez sur un bloc pour inspecter les scrutins et candidats concernés. À gauche de 0 : les sondages étaient plus hauts que l'urne. À droite : le score réel a dépassé les sondages.
            </p>
          </div>

          {/* Axis Legend */}
          <div className="grid grid-cols-2 text-[11px] font-semibold text-muted-foreground pb-2 border-b border-border/70">
            <div className="text-right pr-4 text-amber-600 dark:text-amber-400">
              ← Sur-estimé par les sondages
            </div>
            <div className="text-left pl-4 text-emerald-600 dark:text-emerald-400">
              Sous-estimé (plus haut dans l'urne) →
            </div>
          </div>

          {/* 4 Clickable Bloc Rows */}
          <div className="space-y-3">
            {blocStats.map((item) => {
              const isSelected = selectedBloc === item.bloc;
              const isOver = item.meanDelta < 0;
              const isUnder = item.meanDelta > 0;
              const widthPct = Math.min(
                100,
                (Math.abs(item.meanDelta) / maxAbsMean) * 100
              );

              return (
                <motion.button
                  key={item.bloc}
                  type="button"
                  whileTap={{ scale: 0.995 }}
                  onClick={() => setSelectedBloc(item.bloc)}
                  className={cn(
                    "w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer",
                    isSelected
                      ? "bg-secondary/90 border-primary/40 shadow-sm"
                      : "bg-transparent border-transparent hover:bg-secondary/50 hover:border-border/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: BLOC_META[item.bloc].color }}
                      />
                      <span className="font-bold text-sm text-foreground">
                        {item.bloc}
                      </span>
                      <span className="text-[11px] text-muted-foreground font-mono tabular-nums">
                        ({item.n} cas)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "font-mono font-bold text-sm tabular-nums",
                          item.meanDelta > 0.2
                            ? "text-emerald-600 dark:text-emerald-400"
                            : item.meanDelta < -0.2
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-foreground"
                        )}
                      >
                        {item.meanDelta >= 0 ? "+" : ""}
                        {item.meanDelta.toFixed(2).replace(".", ",")} pt
                      </span>
                    </div>
                  </div>

                  {/* Diverging Track */}
                  <div className="relative h-6 rounded-full bg-muted/80 overflow-hidden flex items-center p-0.5">
                    {/* Tolerance band ±0.5pt */}
                    <div
                      className="absolute top-0 bottom-0 bg-foreground/[0.04] border-x border-foreground/[0.06]"
                      style={{
                        left: `${50 - (0.5 / maxAbsMean) * 50}%`,
                        width: `${(1.0 / maxAbsMean) * 50}%`,
                      }}
                    />
                    <div className="absolute top-0 bottom-0 left-1/2 w-px bg-foreground/25 z-20" />

                    {/* Negative (Overestimated) */}
                    <div className="w-1/2 h-full flex justify-end items-center pr-0.5 relative z-10">
                      {isOver && (
                        <motion.div
                          key={`${period}-${item.bloc}-neg`}
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          className="h-4 rounded-l-full bg-amber-500 dark:bg-amber-400"
                        />
                      )}
                    </div>

                    {/* Positive (Underestimated) */}
                    <div className="w-1/2 h-full flex justify-start items-center pl-0.5 relative z-10">
                      {isUnder && (
                        <motion.div
                          key={`${period}-${item.bloc}-pos`}
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          className="h-4 rounded-r-full bg-emerald-500 dark:bg-emerald-400"
                        />
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* 2024 Legislative Seats Reminder Bar */}
          <div className="p-4 rounded-2xl bg-secondary/70 border border-border/70 flex items-start gap-3 text-xs">
            <Landmark className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 text-muted-foreground leading-relaxed">
              <strong className="text-foreground font-semibold">
                Effet amplifié en sièges (Législatives 2024 T2) :
              </strong>{" "}
              projeté autour de <strong>200 à 240+ députés</strong> dans les enquêtes d'entre-deux-tours (Ipsos, Elabe), le bloc <strong>RN et alliés</strong> obtient <strong>142 sièges</strong> (-8,1 pts de part d'Assemblée face aux projections), tandis que le <strong>Nouveau Front Populaire</strong> arrive en tête avec <strong>193 sièges</strong> (+5,2 pts au-dessus des moyennes).
            </div>
          </div>
        </div>

        {/* Right 5 cols: Interactive Proof Panel for Selected Bloc */}
        <div className="lg:col-span-5 editorial-card p-6 sm:p-7 flex flex-col justify-between space-y-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${period}-${activeBlocData.bloc}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-border/70">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
                    Preuves chiffrées ({period === "recent" ? "2017–2026" : period === "historic" ? "2002–2014" : "2002–2026"})
                  </span>
                  <h4 className="text-lg font-bold text-foreground mt-0.5">
                    {activeBlocData.bloc}
                  </h4>
                </div>
                <span
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-bold border font-mono tabular-nums",
                    BLOC_META[activeBlocData.bloc].pillClass
                  )}
                >
                  MAE : ±{activeBlocData.mae.toFixed(2).replace(".", ",")} pt
                </span>
              </div>

              <div className="space-y-2.5">
                {activeBlocData.evidence.map((ev, i) => {
                  const isPos = ev.delta > 0;
                  return (
                    <div
                      key={`${ev.electionSlug}-${ev.nom}-${ev.institut}-${i}`}
                      className="p-3 rounded-2xl bg-secondary/50 border border-border/60 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-bold text-foreground truncate">
                          {ev.nom}
                        </div>
                        <div className="text-[11px] text-muted-foreground truncate">
                          {formatScrutinLabel(ev.electionSlug || "", ev.electionType)} ·{" "}
                          {ev.institut}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-muted-foreground">
                          Sondé {formaterPct(ev.scoreSonde)} → Urne{" "}
                          <strong className="text-foreground">
                            {formaterPct(ev.scoreReel)}
                          </strong>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full font-mono font-bold text-xs tabular-nums shrink-0 border",
                          isPos
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                        )}
                      >
                        {formaterPoints(ev.delta)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="pt-3 border-t border-border/70 flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              Sources : Conseil constitutionnel &amp; Ministère de l'Intérieur
            </span>
          </div>
        </div>
      </div>

      {/* 3 Explanatory Mechanisms Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="editorial-card p-5 space-y-2">
          <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
            Mécanisme 1 · Méthodologie
          </span>
          <h4 className="font-bold text-sm text-foreground">
            Du « vote caché » à la sur-correction
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Après le choc de 2002, la généralisation des panels en ligne et des redressements sur le vote antérieur a éliminé la pudeur de déclaration. Depuis 2017, le RN est plus souvent mesuré dans le haut de sa fourchette, voire sur-estimé au second tour (-3,1 pts en 2017, -3,5 pts en 2022).
          </p>
        </div>

        <div className="editorial-card p-5 space-y-2">
          <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
            Mécanisme 2 · Fin de campagne
          </span>
          <h4 className="font-bold text-sm text-foreground">
            Vote utile tardif &amp; mobilisation à gauche
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Les électorats jeunes, urbains ou diplômés arbitrent souvent dans les 72 dernières heures en faveur de la liste la mieux placée à gauche ou écologiste (Jadot +4,5 pts en 2019, Mélenchon +4,5 pts en 2022, listes d'union aux municipales 2026).
          </p>
        </div>

        <div className="editorial-card p-5 space-y-2">
          <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
            Mécanisme 3 · Second tour
          </span>
          <h4 className="font-bold text-sm text-foreground">
            Reports de voix &amp; front républicain
          </h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Dans les duels ou triangulaires, la mobilisation différentielle des abstentionnistes intermittents et les désistements républicains produisent des bascules rapides difficiles à capter dans l'intervalle entre les deux tours.
          </p>
        </div>
      </div>
    </section>
  );
}
