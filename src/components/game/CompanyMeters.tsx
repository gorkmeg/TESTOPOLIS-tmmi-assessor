import type { CompanyStat, CompanyStats } from "@/types/game";

export const STAT_INFO: Record<CompanyStat, { label: string; hint: string; color: string }> = {
  clarity: { label: "Shared clarity", hint: "Does everyone know what testing is for and how it is done?", color: "var(--sky)" },
  capability: { label: "Team capability", hint: "Skills, owners, resources, controlled work products", color: "var(--coral)" },
  confidence: { label: "Release confidence", hint: "How well product risks and quality are known", color: "var(--teal)" },
  trust: { label: "Stakeholder trust", hint: "Do management and clinics trust testing?", color: "var(--purple)" },
};

/** NOVA's company progress — a story measure, deliberately separate from XP and learning scores. */
export function CompanyMeters({ company, compact = false }: { company: CompanyStats; compact?: boolean }) {
  return (
    <section className="border-2 border-navy bg-paper-2 p-4">
      <h2 className="font-display font-extrabold">NOVA company health</h2>
      {!compact && <p className="text-xs text-muted">Changes with your decisions. A story measure — not a learning score and not a TMMi rating.</p>}
      <dl className="mt-3 space-y-2">
        {(Object.keys(STAT_INFO) as CompanyStat[]).map((k) => (
          <div key={k}>
            <dt className="flex justify-between text-sm font-bold">
              <span title={STAT_INFO[k].hint}>{STAT_INFO[k].label}</span>
              <span className="font-mono">{company[k]}</span>
            </dt>
            <dd>
              <div className="h-3 border-2 border-navy bg-paper" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={company[k]} aria-label={STAT_INFO[k].label}>
                <div className="h-full transition-[width] duration-500" style={{ width: `${company[k]}%`, background: STAT_INFO[k].color }} />
              </div>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
