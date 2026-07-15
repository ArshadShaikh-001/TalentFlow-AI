import { Navigate, Route, Routes } from 'react-router-dom';

import MainLayout from './layout/MainLayout';
import CandidatesPage from './pages/CandidatesPage';
import DashboardPage from './pages/DashboardPage';
import JobsPage from './pages/JobsPage';
import RankingPage from './pages/RankingPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
	return (
		<Routes>
			<Route element={<MainLayout />}>
				<Route index element={<DashboardPage />} />
				<Route path="candidates" element={<CandidatesPage />} />
				<Route path="jobs" element={<JobsPage />} />
				<Route path="ranking" element={<RankingPage />} />
				<Route path="settings" element={<SettingsPage />} />
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}