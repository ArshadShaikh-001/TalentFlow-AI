import { useEffect, useMemo, useState } from "react";

import DashboardCard from "../components/dashboard/DashboardCard";
import DashboardInsights from "../components/dashboard/DashboardInsights";
import RecentCandidates from "../components/dashboard/RecentCandidates";
import RecentJobs from "../components/dashboard/RecentJobs";

import LoadingSpinner from "../components/candidates/LoadingSpinner";
import EmptyState from "../components/candidates/EmptyState";

import { fetchCandidates } from "../services/candidateService";
import { fetchJobs } from "../services/jobService";
import { fetchRankedCandidates } from "../services/rankingService";

export default function DashboardPage() {
    const [candidates, setCandidates] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [ranking, setRanking] = useState([]);
	const [selectedJobId, setSelectedJobId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
   const loadDashboard = async () => {
    try {
        setLoading(true);
        setError("");

        const [candidateData, jobData] = await Promise.all([
            fetchCandidates(),
            fetchJobs(),
        ]);

        const candidateList = Array.isArray(candidateData)
            ? candidateData
            : [];

        const jobList = Array.isArray(jobData)
            ? jobData
            : [];

        setCandidates(candidateList);
        setJobs(jobList);

        if (jobList.length > 0) {
    setSelectedJobId(String(jobList[0].id));
} else {
    setSelectedJobId("");
    setRanking([]);
}

    } catch (err) {
        const apiMessage =
            err?.response?.data?.detail;

        setError(
            apiMessage ||
                "Unable to load dashboard."
        );
    } finally {
        setLoading(false);
    }
};

loadDashboard();
    }, []);

	useEffect(() => {
    if (!selectedJobId) {
        setRanking([]);
        return;
    }

    const loadRanking = async () => {
        try {
            const rankingData = await fetchRankedCandidates(selectedJobId);

            setRanking(
                Array.isArray(rankingData)
                    ? rankingData
                    : []
            );
        } catch {
            setRanking([]);
        }
    };

    loadRanking();
}, [selectedJobId]);

// 	useEffect(() => {
//     if (!selectedJobId) {
//         setRanking([]);
//         return;
//     }

//     const loadRanking = async () => {
//         try {
//             const rankingData = await fetchRankedCandidates(selectedJobId);

//             setRanking(
//                 Array.isArray(rankingData)
//                     ? rankingData
//                     : []
//             );
//         } catch {
//             setRanking([]);
//         }
//     };

//     loadRanking();
// }, [selectedJobId]);

    const statistics = useMemo(() => {
    const scores = ranking.map(
        (item) => item.overall_score
    );

    return {
        totalCandidates: candidates.length,

        totalJobs: jobs.length,

        highestATS:
            scores.length > 0
                ? Math.max(...scores)
                : 0,

        lowestATS:
            scores.length > 0
                ? Math.min(...scores)
                : 0,
    };
}, [candidates, jobs, ranking]);

    if (loading) {
        return <LoadingSpinner />;
    }

    if (error) {
        return (
            <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700"
            >
                {error}
            </div>
        );
    }

    if (
        candidates.length === 0 &&
        jobs.length === 0
    ) {
        return (
            <EmptyState message="No dashboard data available." />
        );
    }

    return (
        <section className="space-y-8">

            <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 p-8 text-white shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">
                    TalentFlow AI
                </p>

                <h1 className="mt-2 text-4xl font-bold">
                    Dashboard
                </h1>

				

                <p className="mt-3 max-w-3xl text-slate-200">
                    Monitor candidates, jobs and ATS
                    ranking from one place.
                </p>
            </div>

			<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <label className="mb-2 block text-sm font-semibold text-slate-700">
        Select Job
    </label>

    <select
        value={selectedJobId}
        onChange={(e) => setSelectedJobId(e.target.value)}
        className="w-full rounded-xl border border-slate-300 px-4 py-3"
    >
        {jobs.map((job) => (
            <option key={job.id} value={job.id}>
                {job.job_title}
            </option>
        ))}
    </select>
</div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

                <DashboardCard
                    title="Candidates"
                    value={statistics.totalCandidates}
                    subtitle="Total Candidates"
                    icon="👤"
                    color="bg-sky-600"
                    to="/candidates"
                />

                <DashboardCard
                    title="Jobs"
                    value={statistics.totalJobs}
                    subtitle="Active Jobs"
                    icon="💼"
                    color="bg-emerald-600"
                    to="/jobs"
                />

                <DashboardCard
                    title="Highest ATS"
                    value={`${statistics.highestATS}%`}
                    subtitle="Best Match"
                    icon="🏆"
                    color="bg-amber-500"
                    to="/ranking"
                />

             <DashboardCard
    title="Lowest ATS"
    value={`${statistics.lowestATS}%`}
    subtitle="Selected Job"
    icon="📉"
    color="bg-violet-600"
    to="/ranking"
/>

            </div>

            <div className="grid gap-6 xl:grid-cols-2">

                <RecentCandidates
                    candidates={candidates}
                />

                <RecentJobs
                    jobs={jobs}
                />

            </div>

            <DashboardInsights
                candidates={candidates}
            />

        </section>
    );
}