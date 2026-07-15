import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import JobTable from '../components/jobs/JobTable';
import { fetchJobs } from '../services/jobService';
import { DATA_REFRESH_EVENT } from '../utils/dataRefresh';

export default function JobsPage() {
	const navigate = useNavigate();
	const [jobs, setJobs] = useState([]);

	const [searchTerm, setSearchTerm] = useState('');
	const [sortBy, setSortBy] = useState('title-asc');
	const [experienceFilter, setExperienceFilter] = useState('all');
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

	const filteredJobs = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    let result = jobs.filter((job) => {
        const skills = Array.isArray(job.required_skills)
            ? job.required_skills.join(' ')
            : '';

        const matchesSearch =
            !query ||
            job.title?.toLowerCase().includes(query) ||
            job.education?.toLowerCase().includes(query) ||
            job.description?.toLowerCase().includes(query) ||
            skills.toLowerCase().includes(query);

        const matchesExperience =
            experienceFilter === 'all' ||
            (experienceFilter === '0' &&
                job.minimum_experience === 0) ||
            (experienceFilter === '1' &&
                job.minimum_experience >= 1) ||
            (experienceFilter === '2' &&
                job.minimum_experience >= 2) ||
            (experienceFilter === '5' &&
                job.minimum_experience >= 5);

        return matchesSearch && matchesExperience;
    });

    switch (sortBy) {
        case 'title-desc':
            result.sort((a, b) =>
                b.title.localeCompare(a.title)
            );
            break;

        case 'newest':
            result.sort(
                (a, b) =>
                    new Date(b.created_at) -
                    new Date(a.created_at)
            );
            break;

        case 'oldest':
            result.sort(
                (a, b) =>
                    new Date(a.created_at) -
                    new Date(b.created_at)
            );
            break;

        case 'experience':
            result.sort(
                (a, b) =>
                    b.minimum_experience -
                    a.minimum_experience
            );
            break;

        default:
            result.sort((a, b) =>
                a.title.localeCompare(b.title)
            );
    }

    return result;
}, [
    jobs,
    searchTerm,
    sortBy,
    experienceFilter,
]);

	return (
		<section className="space-y-6">
			<div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 px-6 py-6 text-white shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">ATS Job List</p>
				<h1 className="mt-2 text-3xl font-semibold tracking-tight">Jobs</h1>
				<p className="mt-2 max-w-3xl text-sm text-slate-200">
					Review parsed job records pulled directly from the backend read-only API.
				</p>
			</div>
			<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

    <label
        htmlFor="job-search"
        className="mb-2 block text-sm font-semibold text-slate-700"
    >
        Search Jobs
    </label>

    <input
        id="job-search"
        type="text"
        placeholder="Search by title, education, skills or description..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="mb-5 w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
    />

    <div className="grid gap-4 md:grid-cols-2">

        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                Sort By
            </label>

            <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
            >
                <option value="title-asc">Title (A → Z)</option>
                <option value="title-desc">Title (Z → A)</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="experience">
                    Highest Experience Required
                </option>
            </select>
        </div>

        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                Experience
            </label>

            <select
                value={experienceFilter}
                onChange={(e) =>
                    setExperienceFilter(e.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
            >
                <option value="all">All</option>
                <option value="0">Freshers</option>
                <option value="1">1+ Years</option>
                <option value="2">2+ Years</option>
                <option value="5">5+ Years</option>
            </select>
        </div>

    </div>

</div>

			{isLoading ? (
				<LoadingSpinner />
			) : errorMessage ? (
				<div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-6 py-5 text-sm text-rose-700 shadow-sm">
					{errorMessage}
				</div>
			) : filteredJobs.length === 0 ? (
				<EmptyState
    message={
        searchTerm
            ? 'No jobs match your search.'
            : 'No jobs found.'
    }
/>
			) : (
				<JobTable
    jobs={filteredJobs}
    onViewJob={(jobId) =>
        navigate(`/jobs/${jobId}`)
    }
/>
			)}
		</section>
	);
}