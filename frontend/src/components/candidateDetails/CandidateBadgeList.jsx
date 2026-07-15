function getBadgeClasses(tone) {
	switch (tone) {
		case 'emerald':
			return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200';
		default:
			return 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200';
	}
}

export default function CandidateBadgeList({ title, badges, emptyLabel, tone = 'slate' }) {
	const hasBadges = Array.isArray(badges) && badges.length > 0;

	return (
		<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
			<h2 className="text-lg font-semibold text-slate-900">{title}</h2>
			<div className="mt-4 flex flex-wrap gap-2">
				{hasBadges ? (
					badges.map((badge) => (
						<span key={badge} className={`rounded-full px-3 py-1 text-xs font-semibold ${getBadgeClasses(tone)}`}>
							{badge}
						</span>
					))
				) : (
					<p className="text-sm text-slate-500">{emptyLabel}</p>
				)}
			</div>
		</div>
	);
}