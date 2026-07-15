import { Link } from "react-router-dom";

export default function RecentCandidates({ candidates = [] }) {
    const latestCandidates = [...candidates]
        .sort(
            (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime()
        )
        .slice(0, 5);

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-800">
                    Latest Candidates
                </h2>

                <Link
                    to="/candidates"
                    className="text-sm font-medium text-sky-600 hover:text-sky-700"
                >
                    View All →
                </Link>
            </div>

            <div className="space-y-4">
                {latestCandidates.map((candidate) => (
                    <div
                        key={candidate.id}
                        className="flex items-center justify-between rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50"
                    >
                        <div>
                            <h3 className="font-semibold text-slate-800">
                                {candidate.name}
                            </h3>

                            <p className="text-sm text-slate-500">
                                {candidate.email}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                {candidate.education}
                            </p>
                        </div>

                        <div className="text-right">
                            <p className="text-sm font-semibold text-slate-700">
                                {candidate.experience_years} yrs
                            </p>

                            <p className="text-xs text-slate-400">
                                {new Date(candidate.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                ))}

                {latestCandidates.length === 0 && (
                    <p className="text-center text-slate-500">
                        No candidates available.
                    </p>
                )}
            </div>
        </div>
    );
}