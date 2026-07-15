import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import CandidateBadgeList from '../components/candidateDetails/CandidateBadgeList';
import CandidateInfoGrid from '../components/candidateDetails/CandidateInfoGrid';
import CandidateProjectsList from '../components/candidateDetails/CandidateProjectsList';
import CandidateSummaryCard from '../components/candidateDetails/CandidateSummaryCard';
import { fetchCandidateById } from '../services/candidateService';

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

export default function CandidateDetailsPage() {
	const { candidateId } = useParams();
	const [candidate, setCandidate] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState('');

	useEffect(() => {
		let isActive = true;

		const loadCandidate = async () => {
			try {
				setIsLoading(true);
				setErrorMessage('');
				setCandidate(null);

				const candidateRecord = await fetchCandidateById(candidateId);

				if (!isActive) {
					return;
				}

				setCandidate(candidateRecord);
			} catch (error) {
				if (!isActive) {
					return;
				}

				const apiMessage = error?.response?.data?.detail;
				setErrorMessage(apiMessage || 'Unable to load candidate details right now. Please try again.');
			} finally {
				if (isActive) {
					setIsLoading(false);
				}
			}
		};

		if (candidateId) {
			loadCandidate();
		} else {
			setErrorMessage('Candidate ID is missing.');
			setIsLoading(false);
		}

		return () => {
			isActive = false;
		};
	}, [candidateId]);

	const createdDate = useMemo(() => formatCreatedDate(candidate?.created_at), [candidate?.created_at]);

	if (isLoading) {
		return <LoadingSpinner />;
	}

	if (errorMessage) {
		return (
			<section className="space-y-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Candidate Profile</p>
						<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Details</h1>
					</div>
					<Link to="/candidates" className="text-sm font-semibold text-sky-700 hover:text-sky-800">
						Back to Candidates
					</Link>
				</div>
				<div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm">
					{errorMessage}
				</div>
			</section>
		);
	}

	if (!candidate) {
		return <EmptyState message="No candidates found." />;
	}

	return (
		<section className="space-y-6">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Candidate Profile</p>
					<h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{candidate.name}</h1>
					<p className="mt-2 text-sm text-slate-500">Detailed ATS profile loaded from the backend read-only API.</p>
				</div>
				<Link
					to="/candidates"
					className="inline-flex items-center rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50"
				>
					Back to Candidates
				</Link>
			</div>

			<CandidateSummaryCard
				candidate={candidate}
				createdDate={createdDate}
			/>

			<CandidateInfoGrid candidate={candidate} />

			<div className="grid gap-6 xl:grid-cols-2">
				<CandidateBadgeList title="Skills" badges={candidate.skills} emptyLabel="No skills listed." tone="emerald" />
				<CandidateProjectsList projects={candidate.projects} />
			</div>
		</section>
	);
}