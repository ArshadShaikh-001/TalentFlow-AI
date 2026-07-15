function InfoCard({ label, value }) {
	return (
		<div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
			<p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
			<p className="mt-2 text-sm font-medium text-slate-900">{value}</p>
		</div>
	);
}

export default function JobInfoGrid({ job }) {
	return (
		<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
			<InfoCard label="Job Title" value={job.job_title} />
			<InfoCard label="Education" value={job.education} />
			<InfoCard label="Minimum Experience" value={`${job.minimum_experience} year${job.minimum_experience === 1 ? '' : 's'}`} />
			<InfoCard label="Created Date" value={new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} />
			<InfoCard label="Job ID" value={job.id} />
			<InfoCard label="Description Length" value={`${job.description?.length || 0} characters`} />
		</div>
	);
}