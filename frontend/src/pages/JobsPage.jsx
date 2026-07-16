import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import JobTable from '../components/jobs/JobTable';
import {
    fetchJobs,
    deleteJobs,
} from '../services/jobService';
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import toast from "react-hot-toast";
import { DATA_REFRESH_EVENT } from '../utils/dataRefresh';

export default function JobsPage() {
	const navigate = useNavigate();
	const [jobs, setJobs] = useState([]);
	const [selectedJobs, setSelectedJobs] = useState([]);
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [sortBy, setSortBy] = useState('title-asc');
	const [experienceFilter, setExperienceFilter] = useState('all');
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState('');

const loadJobs = async () => {
    try {
        setIsLoading(true);
        setErrorMessage("");

        const jobList = await fetchJobs();

        setJobs(
            Array.isArray(jobList)
                ? jobList
                : []
        );

    } catch (error) {

        const apiMessage =
            error?.response?.data?.detail;

        setErrorMessage(
            apiMessage ||
            "Unable to load jobs right now. Please try again."
        );

        setJobs([]);

    } finally {

        setIsLoading(false);

    }
};
			useEffect(() => {

    loadJobs();

    const handleDataRefresh = () => {
        loadJobs();
    };

    window.addEventListener(
        DATA_REFRESH_EVENT,
        handleDataRefresh
    );

    return () => {
        window.removeEventListener(
            DATA_REFRESH_EVENT,
            handleDataRefresh
        );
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

const toggleJob = (jobId) => {
    setSelectedJobs((previous) =>
        previous.includes(jobId)
            ? previous.filter((id) => id !== jobId)
            : [...previous, jobId]
    );
};

const toggleAllJobs = () => {
    if (selectedJobs.length === filteredJobs.length) {
        setSelectedJobs([]);
        return;
    }

    setSelectedJobs(
        filteredJobs.map((job) => job.id)
    );
};

const handleDeleteJobs = async () => {

    try {

        setDeleteLoading(true);

        await deleteJobs(selectedJobs);

        await loadJobs();

        setSelectedJobs([]);

        setShowDeleteModal(false);

        toast.success(
            selectedJobs.length === 1
                ? "Job deleted successfully."
                : `${selectedJobs.length} jobs deleted successfully.`
        );

    } catch (error) {

        const apiMessage =
            error?.response?.data?.detail;

        toast.error(
            apiMessage ||
            "Unable to delete jobs."
        );

    } finally {

        setDeleteLoading(false);

    }

};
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
{selectedJobs.length > 0 && (
    <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 shadow-sm md:flex-row md:items-center md:justify-between">

        <div>
            <h2 className="text-lg font-semibold text-sky-800">
                {selectedJobs.length} Job
                {selectedJobs.length > 1 ? "s" : ""} Selected
            </h2>

            <p className="text-sm text-sky-700">
                Delete the selected jobs.
            </p>
        </div>

        <div className="flex flex-wrap gap-3">

            <button
                type="button"
				onClick={() => setShowDeleteModal(true)}
                className="rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
                🗑 Delete Selected
            </button>

            <button
                type="button"
                onClick={() => setSelectedJobs([])}
                className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
                Clear Selection
            </button>

        </div>

    </div>
)}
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
    selectedJobs={selectedJobs}
    onToggleJob={toggleJob}
    onToggleAll={toggleAllJobs}
    onViewJob={(jobId) =>
        navigate(`/jobs/${jobId}`)
    }
/>
			)}
			<ConfirmDeleteModal
	open={showDeleteModal}
	count={selectedJobs.length}
	title="Delete Jobs"
	itemName="job"
	loading={deleteLoading}
	onCancel={() => setShowDeleteModal(false)}
	onConfirm={handleDeleteJobs}
/>
		</section>
	);
}