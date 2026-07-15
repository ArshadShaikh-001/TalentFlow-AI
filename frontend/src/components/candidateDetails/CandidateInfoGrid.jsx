function InfoCard({ label, value }) {
	return (
		<div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
			<p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</p>
			<p className="mt-2 text-sm font-medium text-slate-900">{value}</p>
		</div>
	);
}

export default function CandidateInfoGrid({ candidate }) {
	return (
		<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
			<InfoCard label="Email" value={candidate.email} />
			<InfoCard label="Phone" value={candidate.phone} />
			<InfoCard label="Education" value={candidate.education} />
			<InfoCard label="Experience" value={`${candidate.experience_years} year${candidate.experience_years === 1 ? '' : 's'}`} />
			<InfoCard label="Resume Filename" value={candidate.resume_filename} />
			<InfoCard label="Candidate ID" value={candidate.id} />
		</div>
	);
}