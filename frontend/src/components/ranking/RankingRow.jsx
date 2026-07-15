import { FaMedal } from 'react-icons/fa';

function formatNumber(value) {
	if (typeof value !== 'number') {
		return '-';
	}

	return value.toFixed(1);
}

function formatBadgeList(values) {
	if (!Array.isArray(values) || values.length === 0) {
		return <span className="text-slate-400">-</span>;
	}

	return (
		<div className="flex flex-wrap gap-2">
			{values.map((value) => (
				<span
					key={value}
					className="rounded-full px-2.5 py-1 text-xs font-semibold"
				>
					{value}
				</span>
			))}
		</div>
	);
}

function getMedal(rank) {
	switch (rank) {
		case 1:
			return { icon: FaMedal, label: 'Gold medal', tone: 'text-amber-500' };
		case 2:
			return { icon: FaMedal, label: 'Silver medal', tone: 'text-slate-400' };
		case 3:
			return { icon: FaMedal, label: 'Bronze medal', tone: 'text-amber-700' };
		default:
			return { icon: null, label: null, tone: 'text-slate-700' };
	}
}

export default function RankingRow({
    candidate,
    selected,
    onToggle,
}) {
	const medal = getMedal(candidate.rank);
	const score = Math.max(0, Math.min(100, Number(candidate.overall_score) || 0));
	const skillMatch = Number(candidate.skill_match_percentage) || 0;

	return (
		<tr className="transition-colors odd:bg-slate-50/80 even:bg-white hover:bg-sky-50/60 align-top">
			<td className="px-4 py-4">
    <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        className="h-4 w-4 rounded border-slate-300 text-sky-600"
    />
</td>
			<td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-slate-900">
				<div className="flex items-center gap-2">
					{medal.icon ? <medal.icon className={medal.tone} aria-hidden="true" /> : null}
					<span className={medal.tone}>{candidate.rank}</span>
				</div>
			</td>
			<td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700">{candidate.name}</td>
			<td className="min-w-[14rem] px-4 py-4 text-sm text-slate-600">
				<div className="flex items-center gap-3">
					<div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
						<div
							className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 transition-all"
							style={{ width: `${score}%` }}
						/>
					</div>
					<span className="whitespace-nowrap text-xs font-semibold text-slate-700">{formatNumber(score)}</span>
				</div>
			</td>
			<td className="whitespace-nowrap px-4 py-4 text-sm font-semibold text-slate-700">{formatNumber(skillMatch)}%</td>
			<td className="min-w-[16rem] px-4 py-4 text-sm text-slate-600">
				<div className="flex flex-wrap gap-2">
					{Array.isArray(candidate.matched_skills) && candidate.matched_skills.length > 0 ? (
						candidate.matched_skills.map((skill) => (
							<span key={skill} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
								{skill}
							</span>
						))
					) : (
						<span className="text-slate-400">-</span>
					)}
				</div>
			</td>
			<td className="min-w-[16rem] px-4 py-4 text-sm text-slate-600">
				<div className="flex flex-wrap gap-2">
					{Array.isArray(candidate.missing_skills) && candidate.missing_skills.length > 0 ? (
						candidate.missing_skills.map((skill) => (
							<span key={skill} className="rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
								{skill}
							</span>
						))
					) : (
						<span className="text-slate-400">-</span>
					)}
				</div>
			</td>
		</tr>
	);
}