function getInitials(name) {
	if (!name) {
		return 'CV';
	}

	return name
		.split(' ')
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0]?.toUpperCase() || '')
		.join('');
}

function SummaryItem({ label, value }) {
	return (
		<div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/10">
			<p className="text-xs uppercase tracking-[0.18em] text-slate-300">{label}</p>
			<p className="mt-1 text-sm font-semibold text-white">{value}</p>
		</div>
	);
}

export default function CandidateSummaryCard({ candidate, createdDate }) {
	return (
		<div className="overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 text-white shadow-sm">
			<div className="grid gap-6 p-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
				<div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white/10 text-3xl font-bold tracking-[0.12em] text-white ring-1 ring-inset ring-white/10">
					{getInitials(candidate.name)}
				</div>
				<div className="min-w-0">
					<div className="flex flex-wrap items-center gap-3">
						<h2 className="text-2xl font-semibold tracking-tight">{candidate.name}</h2>
						<span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sky-100">
							Candidate #{candidate.id}
						</span>
					</div>
					<p className="mt-2 max-w-3xl text-sm text-slate-200">
						{candidate.education}
					</p>
					<div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
						<SummaryItem label="Email" value={candidate.email} />
						<SummaryItem label="Phone" value={candidate.phone} />
						<SummaryItem label="Experience" value={`${candidate.experience_years} year${candidate.experience_years === 1 ? '' : 's'}`} />
						<SummaryItem label="Created" value={createdDate} />
					</div>
				</div>
			</div>
		</div>
	);
}