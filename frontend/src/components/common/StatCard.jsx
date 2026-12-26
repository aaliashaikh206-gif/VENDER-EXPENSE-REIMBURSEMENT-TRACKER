export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  badge,
  onClick,
}) {
  const tones = {
    navy: {
      iconBg: 'bg-navy-950/10 text-navy-950 dark:bg-indigo-950/70 dark:text-indigo-200',
      ring: 'hover:border-navy-800/30',
      badge: 'bg-navy-50 text-navy-950 dark:bg-indigo-950/60 dark:text-indigo-200',
      bar: 'from-slate-900 to-indigo-600',
    },
    blue: {
      iconBg: 'bg-royal-50 text-royal-600 dark:bg-blue-950/60 dark:text-blue-300',
      ring: 'hover:border-royal-600/30',
      badge: 'bg-royal-50 text-royal-700 dark:bg-blue-950/60 dark:text-blue-300',
      bar: 'from-royal-600 to-sky-500',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300',
      ring: 'hover:border-amber-500/30',
      badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
      bar: 'from-amber-500 to-orange-500',
    },
    green: {
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300',
      ring: 'hover:border-emerald-500/30',
      badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
      bar: 'from-emerald-500 to-teal-500',
    },
    red: {
      iconBg: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-300',
      ring: 'hover:border-red-500/30',
      badge: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300',
      bar: 'from-red-500 to-rose-500',
    },
  };

  const t = tones[tone] || tones.blue;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`card relative overflow-hidden p-5 text-left w-full ${
        onClick ? `cursor-pointer card-hover ${t.ring}` : ''
      }`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.bar}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {value}
          </p>
        </div>
        {Icon && (
          <div className={`shrink-0 p-3 rounded-xl ${t.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
        {badge && (
          <span className={`shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-full ${t.badge}`}>
            {badge}
          </span>
        )}
      </div>
    </Wrapper>
  );
}
