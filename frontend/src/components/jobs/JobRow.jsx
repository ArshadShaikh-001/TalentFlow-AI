function formatCreatedDate(createdAt) {
	if (!createdAt) {
		return '-';
	}

	const date = new Date(createdAt);

	if (Number.isNaN(date.getTime())) {
		return '-';
	}

	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	}).format(date);
}

function formatRequiredSkills(requiredSkills) {
	if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
		return '-';
	}

	return requiredSkills.join(', ');
}

export default function JobRow({
    job,
    selected,
    onToggle,
    onView,
}) {
	return (
		<tr className="transition-colors odd:bg-slate-50/80 even:bg-white hover:bg-sky-50/60">
			<td className="px-4 py-4">
    <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
    />
</td>

<td className="whitespace-nowrap px-4 py-4 text-sm font-medium text-slate-900">
    {job.id}
</td>
			<td className="px-4 py-4 text-sm text-slate-700">{job.title}</td>
			<td className="px-4 py-4 text-sm text-slate-600">{job.education}</td>
			<td className="px-4 py-4 text-sm text-slate-600">{formatRequiredSkills(job.required_skills)}</td>
			<td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">
				{job.minimum_experience} year{job.minimum_experience === 1 ? '' : 's'}
			</td>
			<td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">{formatCreatedDate(job.created_at)}</td>
			<td className="whitespace-nowrap px-4 py-4 text-sm">
				<button
					type="button"
					onClick={onView}
					className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:border-sky-300 hover:bg-sky-100 hover:text-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
				>
					View
				</button>
			</td>
		</tr>
	);
}