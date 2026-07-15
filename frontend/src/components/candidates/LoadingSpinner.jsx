export default function LoadingSpinner({ message = 'Loading candidates...', compact = false }) {
	const containerClasses = compact
		? 'flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-8 shadow-sm'
		: 'flex min-h-[320px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm';

	return (
		<div className={containerClasses}>
			<div className="flex flex-col items-center gap-3 text-slate-600">
				<div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-sky-600" />
				<p className="text-sm font-medium">{message}</p>
			</div>
		</div>
	);
}