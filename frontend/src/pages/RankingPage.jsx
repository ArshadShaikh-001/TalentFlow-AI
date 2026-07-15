import { useEffect, useMemo, useState } from 'react';
import ConfirmDeleteModal from "../components/common/ConfirmDeleteModal";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import EmptyState from '../components/candidates/EmptyState';
import LoadingSpinner from '../components/candidates/LoadingSpinner';
import RankingTable from '../components/ranking/RankingTable';
import { fetchJobs } from '../services/jobService';
import { fetchRankedCandidates } from '../services/rankingService';
import { deleteCandidates } from "../services/candidateService";

export default function RankingPage() {
	const [jobs, setJobs] = useState([]);
	const [selectedJobId, setSelectedJobId] = useState('');
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [rankedCandidates, setRankedCandidates] = useState([]);
	const [selectedCandidates, setSelectedCandidates] = useState([]);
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
    loadRanking();
}, [selectedJobId]);

	const selectedJob = useMemo(
		() => jobs.find((job) => String(job.id) === String(selectedJobId)),
		[jobs, selectedJobId],
	);

	const loadRanking = async () => {
    if (!selectedJobId) {
        setRankedCandidates([]);
        setRankingError("");
        return;
    }

    try {
        setIsRankingLoading(true);
        setRankingError("");

        const rankingList =
            await fetchRankedCandidates(selectedJobId);

        setRankedCandidates(
            Array.isArray(rankingList)
                ? rankingList
                : []
        );
    } catch (error) {
        const apiMessage =
            error?.response?.data?.detail;

        setRankingError(
            apiMessage ||
            "Unable to load ranking data right now."
        );

        setRankedCandidates([]);
    } finally {
        setIsRankingLoading(false);
    }
};
	const handleJobChange = (event) => {
    setSelectedCandidates([]);
    setSelectedJobId(event.target.value);
};
const toggleCandidate = (candidateId) => {
    setSelectedCandidates((previous) =>
        previous.includes(candidateId)
            ? previous.filter((id) => id !== candidateId)
            : [...previous, candidateId]
    );
};

const toggleAllCandidates = () => {
    if (selectedCandidates.length === rankedCandidates.length) {
        setSelectedCandidates([]);
        return;
    }

    setSelectedCandidates(
        rankedCandidates.map((candidate) => candidate.candidate_id)
    );
};

const exportRankingReport = () => {
    const selectedData = rankedCandidates.filter(candidate =>
        selectedCandidates.includes(candidate.candidate_id)
    );

    if (selectedData.length === 0) {
        alert("Please select at least one candidate.");
        return;
    }

    const excelData = selectedData.map(candidate => ({
        Rank: candidate.rank,
        "Candidate Name": candidate.name,
        "ATS Score (%)": candidate.overall_score,
        "Skill Match (%)": candidate.skill_match_percentage,
        "Matched Skills": candidate.matched_skills.join("\n"),
        "Missing Skills": candidate.missing_skills.join("\n"),
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);

    worksheet["!cols"] = [
        { wch: 8 },
        { wch: 30 },
        { wch: 15 },
        { wch: 18 },
        { wch: 45 },
        { wch: 45 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Ranking Report"
    );

    const fileName =
        `TalentFlow_Ranking_Report_${
            new Date().toISOString().slice(0, 10)
        }.xlsx`;

    XLSX.writeFile(workbook, fileName);
};

const handleDeleteCandidates = async () => {
    try {
        setDeleteLoading(true);

        await deleteCandidates(selectedCandidates);

        await loadRanking();

        setShowDeleteModal(false);
        setSelectedCandidates([]);

        toast.success(
            selectedCandidates.length === 1
                ? "Candidate deleted successfully."
                : `${selectedCandidates.length} candidates deleted successfully.`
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
				{selectedCandidates.length > 0 && (
    <div className="rounded-2xl border border-sky-200 bg-sky-50 p-5 shadow-sm">

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>

                <h2 className="text-lg font-semibold text-sky-800">
                    Selected : {selectedCandidates.length} of {rankedCandidates.length} Candidates
                </h2>

                <p className="mt-1 text-sm text-sky-700">
                    Export the selected candidates or remove them from the database.
                </p>

            </div>

            <div className="flex flex-wrap gap-3">

               <button
    type="button"
    onClick={exportRankingReport}
                    className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                    📄 Export Selected Student Report
                </button>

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

    </div>
)}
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
				<RankingTable
    rankedCandidates={rankedCandidates}
    selectedCandidates={selectedCandidates}
    onToggleCandidate={toggleCandidate}
    onToggleAll={toggleAllCandidates}
/>
			)}
			<ConfirmDeleteModal
    open={showDeleteModal}
    count={selectedCandidates.length}
    loading={deleteLoading}
    onCancel={() => setShowDeleteModal(false)}
    onConfirm={handleDeleteCandidates}
/>
		</section>
	);
}