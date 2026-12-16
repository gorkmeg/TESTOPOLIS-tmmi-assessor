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
    <section className="h-full rounded-[14px] border border-white/20 bg-[rgb(20_33_61/0.92)] p-5 text-white print:bg-white print:text-navy">
      <h2 className="font-display text-[1.125rem] font-extrabold">NOVA company health</h2>
      {!compact && <p className="text-xs text-[#c9d4e8]">Changes with your decisions. A story measure — not a learning score and not a TMMi rating.</p>}
      <dl className="mt-3 space-y-2">
        {(Object.keys(STAT_INFO) as CompanyStat[]).map((k) => (
          <div key={k}>
            <dt className="flex justify-between text-sm font-bold">
              <span title={STAT_INFO[k].hint}>{STAT_INFO[k].label}</span>
              <span className="font-mono">{company[k]}</span>
            </dt>
            <dd>
              <div className="h-3 overflow-hidden rounded-full bg-white/15" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={company[k]} aria-label={STAT_INFO[k].label}>
                <div className="h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${company[k]}%`, background: STAT_INFO[k].color }} />
              </div>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
