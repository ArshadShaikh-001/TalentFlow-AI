import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from "react-hot-toast";
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import EmptyState from '../components/candidates/EmptyState';
import CandidateTable from '../components/candidates/CandidateTable';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import {
	fetchCandidates,
	deleteCandidates,
} from '../services/candidateService';
import { DATA_REFRESH_EVENT } from '../utils/dataRefresh';

export default function CandidatesPage() {
	const navigate = useNavigate();
	const [candidates, setCandidates] = useState([]);
	const [selectedCandidates, setSelectedCandidates] = useState([]);
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');
	const [sortBy, setSortBy] = useState('name-asc');
	const [experienceFilter, setExperienceFilter] = useState('all');
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState('');

	const loadCandidates = async () => {
	try {
		setIsLoading(true);
		setErrorMessage("");

		const candidateList = await fetchCandidates();

		setCandidates(
			Array.isArray(candidateList)
				? candidateList
				: []
		);

	} catch (error) {

		const apiMessage =
			error?.response?.data?.detail;

		setErrorMessage(
			apiMessage ||
			"Unable to load candidates right now."
		);

		setCandidates([]);

	} finally {
		setIsLoading(false);
	}
};
useEffect(() => {
	loadCandidates();

	const handleDataRefresh = () => {
		loadCandidates();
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

	const filteredCandidates = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    let result = candidates.filter((candidate) => {
        const skills = Array.isArray(candidate.skills)
            ? candidate.skills.join(' ')
            : '';

        const matchesSearch =
            !query ||
            candidate.name?.toLowerCase().includes(query) ||
            candidate.email?.toLowerCase().includes(query) ||
            candidate.education?.toLowerCase().includes(query) ||
            skills.toLowerCase().includes(query);

        const matchesExperience =
            experienceFilter === 'all' ||
            (experienceFilter === '0' &&
                candidate.experience_years === 0) ||
            (experienceFilter === '1' &&
                candidate.experience_years >= 1) ||
            (experienceFilter === '2' &&
                candidate.experience_years >= 2) ||
            (experienceFilter === '5' &&
                candidate.experience_years >= 5);

        return matchesSearch && matchesExperience;
    });

    switch (sortBy) {
        case 'name-desc':
            result.sort((a, b) =>
                b.name.localeCompare(a.name)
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
                    b.experience_years -
                    a.experience_years
            );
            break;

        default:
            result.sort((a, b) =>
                a.name.localeCompare(b.name)
            );
    }

    return result;
}, [
    candidates,
    searchTerm,
    sortBy,
    experienceFilter,
]);

const toggleCandidate = (candidateId) => {
    setSelectedCandidates((previous) =>
        previous.includes(candidateId)
            ? previous.filter((id) => id !== candidateId)
            : [...previous, candidateId]
    );
};

const toggleAllCandidates = () => {
    if (selectedCandidates.length === filteredCandidates.length) {
        setSelectedCandidates([]);
        return;
    }

    setSelectedCandidates(
        filteredCandidates.map((candidate) => candidate.id)
    );
};

const handleDeleteCandidates = async () => {

	try {

		setDeleteLoading(true);

		await deleteCandidates(
			selectedCandidates
		);

		setShowDeleteModal(false);

		setSelectedCandidates([]);

		await loadCandidates();

		toast.success(
    `${selectedCandidates.length} candidate(s) deleted successfully.`
);

	} catch (error) {

		const apiMessage =
			error?.response?.data?.detail;

		toast.error(
    apiMessage ||
    "Unable to delete candidates."
);

	} finally {

		setDeleteLoading(false);

	}

};
	return (
		<section className="space-y-6">
			<div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 px-6 py-6 text-white shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">ATS Candidate List</p>
				<h1 className="mt-2 text-3xl font-semibold tracking-tight">Candidates</h1>
				<p className="mt-2 max-w-3xl text-sm text-slate-200">
					Review parsed candidate records pulled directly from the backend read-only API.
				</p>
			</div>

			<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

    <label
        htmlFor="candidate-search"
        className="mb-2 block text-sm font-semibold text-slate-700"
    >
        Search Candidates
    </label>

    <input
        id="candidate-search"
        type="text"
        placeholder="Search by name, email, education or skills..."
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
                onChange={(e) =>
                    setSortBy(e.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
            >
                <option value="name-asc">
                    Name (A → Z)
                </option>

                <option value="name-desc">
                    Name (Z → A)
                </option>

                <option value="newest">
                    Newest First
                </option>

                <option value="oldest">
                    Oldest First
                </option>

                <option value="experience">
                    Highest Experience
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
                    setExperienceFilter(
                        e.target.value
                    )
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3"
            >
                <option value="all">
                    All
                </option>

                <option value="0">
                    Freshers
                </option>

                <option value="1">
                    1+ Years
                </option>

                <option value="2">
                    2+ Years
                </option>

                <option value="5">
                    5+ Years
                </option>
            </select>
        </div>

    </div>

</div>

{selectedCandidates.length > 0 && (
    <div className="flex flex-col gap-4 rounded-2xl border border-sky-200 bg-sky-50 p-5 shadow-sm md:flex-row md:items-center md:justify-between">

        <div>
            <h2 className="text-lg font-semibold text-sky-800">
                {selectedCandidates.length} Candidate
                {selectedCandidates.length > 1 ? "s" : ""} Selected
            </h2>

            <p className="text-sm text-sky-700">
                delete the selected candidates.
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
                onClick={() => setSelectedCandidates([])}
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
			) : filteredCandidates.length === 0 ? (
				<EmptyState
    message={
        searchTerm
            ? 'No candidates match your search.'
            : 'No candidates found.'
    }
/>
			) : (
				<CandidateTable
    candidates={filteredCandidates}
    selectedCandidates={selectedCandidates}
    onToggleCandidate={toggleCandidate}
    onToggleAll={toggleAllCandidates}
    onViewCandidate={(candidateId) =>
        navigate(`/candidates/${candidateId}`)
    }
/>
			)}

			<ConfirmDeleteModal
	open={showDeleteModal}
	count={selectedCandidates.length}
	title="Delete Candidates"
	itemName="candidate"
	loading={deleteLoading}
	onCancel={() => setShowDeleteModal(false)}
	onConfirm={handleDeleteCandidates}
/>
		</section>
	);
}