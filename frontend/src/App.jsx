import { Navigate, Route, Routes } from 'react-router-dom';

import MainLayout from './layout/MainLayout';
import CandidateDetailsPage from './pages/CandidateDetailsPage';
import CandidatesPage from './pages/CandidatesPage';
import DashboardPage from './pages/DashboardPage';
import JobDetailsPage from './pages/JobDetailsPage';
import JobsPage from './pages/JobsPage';
import RankingPage from './pages/RankingPage';
import UploadPage from './pages/UploadPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
	return (
		<Routes>
			<Route element={<MainLayout />}>
				<Route index element={<DashboardPage />} />
				<Route path="candidates" element={<CandidatesPage />} />
				<Route path="candidates/:candidateId" element={<CandidateDetailsPage />} />
				<Route path="jobs" element={<JobsPage />} />
				<Route path="jobs/:jobId" element={<JobDetailsPage />} />
				<Route path="ranking" element={<RankingPage />} />
				<Route path="upload" element={<UploadPage />} />
				<Route path="settings" element={<SettingsPage />} />
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}