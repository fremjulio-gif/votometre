"use client";

import Link from "next/link";
import { ScoreBarChart } from "@/components/ScoreBarChart";
import { PoliticalBiasAnalyzer } from "@/components/PoliticalBiasAnalyzer";
import {
  ArrowRight,
  TrendingDown,
  TrendingUp,
  History,
  Vote,
  Landmark,
  Globe,
  Award,
  Sparkles,
  Building2,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { StatPoint } from "@/lib/stats";

interface MacroSummary {
  totalElections: number;
  totalInstituts: number;
  totalVagues: number;
  totalMesures: number;
  maeGlobal: number;
  biaisGlobal: number;
  tauxDansMarge: number;
  totalConfrontations: number;
}

interface HomeClientProps {
  pointsToDisplay: StatPoint[];
  allPoints: StatPoint[];
  macro: MacroSummary;
}

export function HomeClient({
  pointsToDisplay,
  allPoints,
  macro,
}: HomeClientProps) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-20">
      {/* Apple-Grade Clean Editorial Hero */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-8"
      >
        <div className="space-y-5 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/90 border border-border/80 text-xs font-semibold text-foreground/85 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dot-pulse" />
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span>2002–2026 &amp; Prospectif 2027 · Données officielles certifiées</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-[-0.035em] text-foreground leading-[1.07]">
            Les sondages voient-ils juste le jour du vote ?
          </h1>

          <p className="text-base sm:text-xl text-muted-foreground leading-relaxed font-normal max-w-2xl">
            Depuis vingt ans, Le Votomètre confronte chaque dernière intention de vote publiée aux résultats proclamés dans les urnes — pour mesurer objectivement qui est sous-estimé et qui est sur-estimé.
          </p>

          {/* Apple-style Primary & Secondary Pill CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#biais-politiques"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
            >
              <span>Voir les biais par camp</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="/presidentielles"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-foreground border border-border/80 text-sm font-semibold hover:bg-secondary/70 active:scale-[0.98] transition-all"
            >
              <span>Sondages 2027</span>
            </Link>
          </div>
        </div>

        {/* Minimalist 4-Metric Glass Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="editorial-card p-5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Confrontations auditées
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-foreground block">
              {macro.totalConfrontations}
            </span>
            <span className="text-xs text-muted-foreground block">
              Comparaisons sondage vs urne
            </span>
          </div>

          <div className="editorial-card p-5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Marge d'erreur moyenne
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-foreground block">
              ± {macro.maeGlobal.toFixed(1).replace(".", ",")} pt
            </span>
            <span className="text-xs text-muted-foreground block">
              Écart absolu moyen constaté
            </span>
          </div>

          <div className="editorial-card p-5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Dans la marge (± 1,5 pt)
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 block">
              {macro.tauxDansMarge} %
            </span>
            <span className="text-xs text-muted-foreground block">
              Des prévisions réussies
            </span>
          </div>

          <div className="editorial-card p-5 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Vagues &amp; Instituts
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-foreground block">
              {macro.totalVagues} <span className="text-base font-semibold text-muted-foreground">/ {macro.totalInstituts}</span>
            </span>
            <span className="text-xs text-muted-foreground block">
              Incluant 31 vagues 2027
            </span>
          </div>
        </div>
      </motion.section>

      {/* Pièce maîtresse : Audit empirique des biais gauche vs extrême droite */}
      <PoliticalBiasAnalyzer allPoints={allPoints} />

      {/* 3 Apple Bento Highlight Cards (no heavy border-l-4, soft tinted capsules) */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Trois enseignements clés des urnes
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Ce que montrent les chiffres officiels quand on confronte la période récente à l'historique 2002–2014
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1 */}
          <motion.div
            whileHover={{ y: -3 }}
            className="editorial-card p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block">
                Sur-estimation · 2017–2026
              </span>
              <h3 className="text-lg font-bold text-foreground tracking-tight">
                L'extrême droite souvent plus haute en sondage que dans l'urne
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Sur 20 mesures depuis 2017 (hors législatives), le bloc RN / Reconquête affiche un écart moyen de <strong>-1,51 pt</strong> (12 sur-estimations &gt; 1 pt, 0 sous-estimation). Aux législatives 2024, les projections le plaçaient au-delà de 200 sièges pour 142 élus.
              </p>
            </div>
            <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Présidentielles, Euro &amp; Muni</span>
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                -1,51 pt moyen
              </span>
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div
            whileHover={{ y: -3 }}
            className="editorial-card p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/12 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 block">
                Sous-estimation · 2017–2026
              </span>
              <h3 className="text-lg font-bold text-foreground tracking-tight">
                La gauche &amp; les écologistes régulièrement plus hauts le jour J
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Depuis 2017, le bloc gauche &amp; écologiste surperforme dans les urnes de <strong>+0,81 pt</strong> en moyenne (13 sous-estimations &gt; 1 pt) : Jadot (+4,5 pts en 2019), Mélenchon (+4,5 pts en 2022 T1), NFP premier en sièges en 2024, et 8 listes sur 8 en 2026 (+2,1 pts).
              </p>
            </div>
            <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">41 mesures vérifiées</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                +0,81 pt moyen
              </span>
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div
            whileHover={{ y: -3 }}
            className="editorial-card p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-primary/12 text-primary flex items-center justify-center">
                <History className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                Contexte · 2002–2014
              </span>
              <h3 className="text-lg font-bold text-foreground tracking-tight">
                L'inverse existait avant les panels en ligne
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Entre 2002 et 2014, le « vote caché » jouait parfois dans l'autre sens au 1er tour (Jean-Marie Le Pen +2,9 pts en 2002, Marine Le Pen +1,9 pt en 2012). Les correctifs méthodologiques adoptés depuis ont inversé la tendance.
              </p>
            </div>
            <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Période 2002–2014</span>
              <span className="font-mono font-bold text-foreground tabular-nums">
                -0,03 pt moyen (ED)
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section : Le Baromètre d'Écart Récent */}
      <section className="space-y-4">
        <ScoreBarChart
          points={pointsToDisplay}
          title="Le Baromètre d'Écart Récent (Législatives 2024 · T2 en sièges)"
          subtitle="Confrontation entre les projections de veille (part d'Assemblée) et les sièges obtenus au second tour"
          limit={8}
        />
      </section>

      {/* Explorer l'Observatoire : Apple Bento 6 Tuiles */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Explorer l'Observatoire
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Chaque type de scrutin, le classement des instituts et la sociologie du vote en accès direct
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            href="/presidentielles"
            className="editorial-card p-6 hover:bg-secondary/35 transition-all flex flex-col justify-between group active:scale-[0.985]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-red-500/12 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
                <Vote className="w-5 h-5" />
              </div>
              <span className="font-bold text-foreground block text-base group-hover:text-primary transition-colors">
                Présidentielles
              </span>
              <span className="text-xs text-muted-foreground block leading-relaxed">
                Historique 2002–2022 &amp; 31 vagues de sondages 2027
              </span>
            </div>
            <div className="pt-5 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              <span>Consulter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/legislatives"
            className="editorial-card p-6 hover:bg-secondary/35 transition-all flex flex-col justify-between group active:scale-[0.985]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/12 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <Landmark className="w-5 h-5" />
              </div>
              <span className="font-bold text-foreground block text-base group-hover:text-primary transition-colors">
                Législatives
              </span>
              <span className="text-xs text-muted-foreground block leading-relaxed">
                Hémicycle comparatif, blocs &amp; seuil de 289 sièges
              </span>
            </div>
            <div className="pt-5 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              <span>Consulter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/europeennes"
            className="editorial-card p-6 hover:bg-secondary/35 transition-all flex flex-col justify-between group active:scale-[0.985]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-sky-500/12 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-3">
                <Globe className="w-5 h-5" />
              </div>
              <span className="font-bold text-foreground block text-base group-hover:text-primary transition-colors">
                Européennes
              </span>
              <span className="text-xs text-muted-foreground block leading-relaxed">
                2004 à 2024, scrutins proportionnels &amp; seuil de 5 %
              </span>
            </div>
            <div className="pt-5 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              <span>Consulter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/municipales"
            className="editorial-card p-6 hover:bg-secondary/35 transition-all flex flex-col justify-between group active:scale-[0.985]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="font-bold text-foreground block text-base group-hover:text-primary transition-colors">
                Municipales 2026
              </span>
              <span className="text-xs text-muted-foreground block leading-relaxed">
                42 métropoles, bascules politiques &amp; enjeux locaux
              </span>
            </div>
            <div className="pt-5 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              <span>Consulter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/abstention"
            className="editorial-card p-6 hover:bg-secondary/35 transition-all flex flex-col justify-between group active:scale-[0.985]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Users className="w-5 h-5" />
              </div>
              <span className="font-bold text-foreground block text-base group-hover:text-primary transition-colors">
                Sociologie &amp; Abstention
              </span>
              <span className="text-xs text-muted-foreground block leading-relaxed">
                Simulateur, vote intermittent &amp; 7,7 M de mal-inscrits
              </span>
            </div>
            <div className="pt-5 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              <span>Consulter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          <Link
            href="/instituts"
            className="editorial-card p-6 hover:bg-secondary/35 transition-all flex flex-col justify-between group active:scale-[0.985]"
          >
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Award className="w-5 h-5" />
              </div>
              <span className="font-bold text-foreground block text-base group-hover:text-primary transition-colors">
                Podium des Instituts
              </span>
              <span className="text-xs text-muted-foreground block leading-relaxed">
                Qui est le plus fidèle sur 20 ans d'élections ?
              </span>
            </div>
            <div className="pt-5 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-foreground">
              <span>Consulter</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
