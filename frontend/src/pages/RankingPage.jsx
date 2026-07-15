import { useEffect, useMemo, useState } from 'react';

import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import RankingTable from '../components/ranking/RankingTable';
import { fetchJobs } from '../services/jobService';
import { fetchRankedCandidates } from '../services/rankingService';

export default function RankingPage() {
	const [jobs, setJobs] = useState([]);
	const [selectedJobId, setSelectedJobId] = useState('');
	const [rankedCandidates, setRankedCandidates] = useState([]);
	const [isJobsLoading, setIsJobsLoading] = useState(true);
	const [isRankingLoading, setIsRankingLoading] = useState(false);
	const [jobsError, setJobsError] = useState('');
	const [rankingError, setRankingError] = useState('');

	useEffect(() => {
		let isActive = true;

		const loadJobs = async () => {
			try {
				setIsJobsLoading(true);
				setJobsError('');

				const jobList = await fetchJobs();

				if (!isActive) {
					return;
				}

				const normalizedJobs = Array.isArray(jobList) ? jobList : [];
				setJobs(normalizedJobs);
				if (normalizedJobs.length > 0) {
					setSelectedJobId((currentValue) => currentValue || String(normalizedJobs[0].id));
				}
			} catch (error) {
				if (!isActive) {
					return;
				}

				const apiMessage = error?.response?.data?.detail;
				setJobsError(apiMessage || 'Unable to load jobs right now. Please try again.');
				setJobs([]);
			} finally {
				if (isActive) {
					setIsJobsLoading(false);
				}
			}
		};

		loadJobs();

		return () => {
			isActive = false;
		};
	}, []);

	useEffect(() => {
		if (!selectedJobId) {
			setRankedCandidates([]);
			setRankingError('');
			setIsRankingLoading(false);
			return;
		}

		let isActive = true;

		const loadRanking = async () => {
			try {
				setIsRankingLoading(true);
				setRankingError('');

				const rankingList = await fetchRankedCandidates(selectedJobId);

				if (!isActive) {
					return;
				}

				setRankedCandidates(Array.isArray(rankingList) ? rankingList : []);
			} catch (error) {
				if (!isActive) {
					return;
				}

				const apiMessage = error?.response?.data?.detail;
				setRankingError(apiMessage || 'Unable to load ranking data right now. Please try again.');
				setRankedCandidates([]);
			} finally {
				if (isActive) {
					setIsRankingLoading(false);
				}
			}
		};

		loadRanking();

		return () => {
			isActive = false;
		};
	}, [selectedJobId]);

	const selectedJob = useMemo(
		() => jobs.find((job) => String(job.id) === String(selectedJobId)),
		[jobs, selectedJobId],
	);

	const handleJobChange = (event) => {
		setSelectedJobId(event.target.value);
	};

	return (
		<section className="space-y-6">
			<div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 px-6 py-6 text-white shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">ATS Candidate Ranking</p>
				<h1 className="mt-2 text-3xl font-semibold tracking-tight">Ranking</h1>
				<p className="mt-2 max-w-3xl text-sm text-slate-200">
					Select a job description to load ranked candidates from the backend.
				</p>
			</div>

			<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
				<div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
					<div className="flex-1">
						<label htmlFor="job-select" className="block text-sm font-semibold text-slate-700">
							Choose a job description
						</label>
						<p className="mt-1 text-sm text-slate-500">Jobs are loaded from the backend read-only API.</p>
					</div>
					<div className="w-full md:w-[28rem]">
						<select
							id="job-select"
							value={selectedJobId}
							onChange={handleJobChange}
							disabled={isJobsLoading || jobsError || jobs.length === 0}
							className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-100"
						>
							{jobs.length === 0 ? (
								<option value="">No jobs available</option>
							) : (
								jobs.map((job) => (
									<option key={job.id} value={String(job.id)}>
										{job.title}
									</option>
								))
							)}
						</select>
					</div>
				</div>
				{selectedJob ? (
					<div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-slate-600">
						<span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-700">
							{selectedJob.title}
						</span>
						<span>Role: {selectedJob.job_title}</span>
					</div>
				) : null}
			</div>

			{isJobsLoading ? (
				<LoadingSpinner />
			) : jobsError ? (
				<div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm">
					{jobsError}
				</div>
			) : !selectedJobId ? (
				<EmptyState message="No ranked candidates available." />
			) : isRankingLoading ? (
				<LoadingSpinner />
			) : rankingError ? (
				<div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm">
					{rankingError}
				</div>
			) : rankedCandidates.length === 0 ? (
				<EmptyState message="No ranked candidates available." />
			) : (
				<RankingTable rankedCandidates={rankedCandidates} />
			)}
		</section>
	);
}