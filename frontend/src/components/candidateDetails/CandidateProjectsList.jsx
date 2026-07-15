export default function CandidateProjectsList({ projects }) {
	const hasProjects = Array.isArray(projects) && projects.length > 0;

	return (
		<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
			<h2 className="text-lg font-semibold text-slate-900">Projects</h2>
			{hasProjects ? (
				<ul className="mt-4 space-y-3">
					{projects.map((project, index) => (
						<li key={`${project}-${index}`} className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
							{project}
						</li>
					))}
				</ul>
			) : (
				<p className="mt-4 text-sm text-slate-500">No projects listed.</p>
			)}
		</div>
	);
}