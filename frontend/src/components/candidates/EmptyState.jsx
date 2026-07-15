export default function EmptyState({ message }) {
	return (
		<div className="flex min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 shadow-sm">
			<div className="max-w-sm text-center">
				<p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">Candidates</p>
				<h2 className="mt-3 text-xl font-semibold text-slate-900">{message}</h2>
				<p className="mt-2 text-sm text-slate-600">The backend returned an empty candidate list.</p>
			</div>
		</div>
	);
}