export default function TopNavbar() {
	return (
		<header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
			<div>
				<p className="text-sm font-medium text-slate-500">Project Name</p>
				<h1 className="text-lg font-semibold text-slate-900">TalentFlow</h1>
			</div>

			<div className="flex items-center gap-3">
				<div className="text-right">
					<p className="text-sm font-medium text-slate-900">User</p>
					<p className="text-xs text-slate-500">Avatar placeholder</p>
				</div>
				<div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
					U
				</div>
			</div>
		</header>
	);
}