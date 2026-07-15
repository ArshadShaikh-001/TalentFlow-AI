import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import JobTable from '../components/jobs/JobTable';
import { fetchJobs } from '../services/jobService';
import { DATA_REFRESH_EVENT } from '../utils/dataRefresh';

export default function JobsPage() {
	const navigate = useNavigate();
	const [jobs, setJobs] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState('');

	useEffect(() => {
		let isActive = true;

		const loadJobs = async () => {
			try {
				setIsLoading(true);
				setErrorMessage('');

				const jobList = await fetchJobs();

				if (!isActive) {
					return;
				}

				setJobs(Array.isArray(jobList) ? jobList : []);
			} catch (error) {
				if (!isActive) {
					return;
				}

				const apiMessage = error?.response?.data?.detail;
				setErrorMessage(apiMessage || 'Unable to load jobs right now. Please try again.');
				setJobs([]);
			} finally {
				if (isActive) {
					setIsLoading(false);
				}
			}
		};

		loadJobs();

		const handleDataRefresh = () => {
			loadJobs();
		};

		window.addEventListener(DATA_REFRESH_EVENT, handleDataRefresh);

		return () => {
			isActive = false;
			window.removeEventListener(DATA_REFRESH_EVENT, handleDataRefresh);
		};
	}, []);

	return (
		<section className="space-y-6">
			<div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 px-6 py-6 text-white shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">ATS Job List</p>
				<h1 className="mt-2 text-3xl font-semibold tracking-tight">Jobs</h1>
				<p className="mt-2 max-w-3xl text-sm text-slate-200">
					Review parsed job records pulled directly from the backend read-only API.
				</p>
			</div>

			{isLoading ? (
				<LoadingSpinner />
			) : errorMessage ? (
				<div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm">
					{errorMessage}
				</div>
			) : jobs.length === 0 ? (
				<EmptyState message="No jobs found." />
			) : (
				<JobTable jobs={jobs} onViewJob={(jobId) => navigate(`/jobs/${jobId}`)} />
			)}
		</section>
	);
}