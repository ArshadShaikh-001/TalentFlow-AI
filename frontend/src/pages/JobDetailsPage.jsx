import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import JobBadgeList from '../components/jobDetails/JobBadgeList';
import JobInfoGrid from '../components/jobDetails/JobInfoGrid';
import JobSummaryCard from '../components/jobDetails/JobSummaryCard';
import { fetchJobById } from '../services/jobService';

function formatCreatedDate(createdAt) {
	if (!createdAt) {
		return '-';
	}

	const date = new Date(createdAt);

	if (Number.isNaN(date.getTime())) {
		return '-';
	}

	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	}).format(date);
}

export default function JobDetailsPage() {
	const { jobId } = useParams();
	const [job, setJob] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState('');

	useEffect(() => {
		let isActive = true;

		const loadJob = async () => {
			try {
				setIsLoading(true);
				setErrorMessage('');
				setJob(null);

				const jobRecord = await fetchJobById(jobId);

				if (!isActive) {
					return;
				}

				setJob(jobRecord);
			} catch (error) {
				if (!isActive) {
					return;
				}

				const apiMessage = error?.response?.data?.detail;
				setErrorMessage(apiMessage || 'Unable to load job details right now. Please try again.');
			} finally {
				if (isActive) {
					setIsLoading(false);
				}
			}
		};

		if (jobId) {
			loadJob();
		} else {
			setErrorMessage('Job ID is missing.');
			setIsLoading(false);
		}

		return () => {
			isActive = false;
		};
	}, [jobId]);

	const createdDate = useMemo(() => formatCreatedDate(job?.created_at), [job?.created_at]);

	if (isLoading) {
		return <LoadingSpinner />;
	}

	if (errorMessage) {
		return (
			<section className="space-y-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Job Profile</p>
						<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Details</h1>
					</div>
					<Link to="/jobs" className="text-sm font-semibold text-sky-700 hover:text-sky-800">
						Back to Jobs
					</Link>
				</div>
				<div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm">
					{errorMessage}
				</div>
			</section>
		);
	}

	if (!job) {
		return <EmptyState message="No jobs found." />;
	}

	return (
		<section className="space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Job Profile</p>
					<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{job.title}</h1>
					<p className="mt-2 text-sm text-slate-500">Detailed ATS job profile loaded from the backend read-only API.</p>
				</div>
				<Link
					to="/jobs"
					className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
				>
					Back to Jobs
				</Link>
			</div>

			<JobSummaryCard
				job={job}
				createdDate={createdDate}
			/>

			<JobInfoGrid job={job} />

			<div className="grid gap-6 xl:grid-cols-2">
				<JobBadgeList title="Required Skills" badges={job.required_skills} emptyLabel="No required skills listed." tone="sky" />
				<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
					<h2 className="text-lg font-semibold text-slate-900">Description</h2>
					<p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">{job.description}</p>
				</div>
			</div>

			<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
				<h2 className="text-lg font-semibold text-slate-900">Raw Text</h2>
				<p className="mt-4 whitespace-pre-line rounded-2xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600 ring-1 ring-inset ring-slate-200">
					{job.raw_text}
				</p>
			</div>
		</section>
	);
}