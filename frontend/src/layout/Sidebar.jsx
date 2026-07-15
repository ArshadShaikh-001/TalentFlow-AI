import { NavLink } from 'react-router-dom';
import { FiBarChart2, FiBriefcase, FiHome, FiSettings, FiUploadCloud, FiUsers } from 'react-icons/fi';

const navItems = [
	{ label: 'Dashboard', to: '/', icon: FiHome, end: true },
	{ label: 'Candidates', to: '/candidates', icon: FiUsers },
	{ label: 'Jobs', to: '/jobs', icon: FiBriefcase },
	{ label: 'Ranking', to: '/ranking', icon: FiBarChart2 },
	{ label: 'Upload', to: '/upload', icon: FiUploadCloud },
	{ label: 'Settings', to: '/settings', icon: FiSettings },
];

export default function Sidebar() {
	return (
		<aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white px-4 py-6 md:block">
			<div className="mb-8">
				<p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">TalentFlow</p>
				<h2 className="mt-2 text-lg font-semibold text-slate-900">ATS Workspace</h2>
			</div>

			<nav className="space-y-1">
				{navItems.map(({ label, to, icon: Icon, end }) => (
					<NavLink
						key={label}
						to={to}
						end={end}
						className={({ isActive }) =>
							[
								'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
								isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
							].join(' ')
						}
					>
						<Icon className="text-base" />
						<span>{label}</span>
					</NavLink>
				))}
			</nav>
		</aside>
	);
}