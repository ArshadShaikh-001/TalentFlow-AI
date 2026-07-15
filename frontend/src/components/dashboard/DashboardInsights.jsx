export default function DashboardInsights({ candidates = [] }) {
    const totalCandidates = candidates.length;

    const freshers = candidates.filter(
        (candidate) => candidate.experience_years === 0
    ).length;

    const experienced = totalCandidates - freshers;

    const totalSkills = candidates.reduce(
        (sum, candidate) => sum + (candidate.skills?.length || 0),
        0
    );

    const averageSkills =
        totalCandidates === 0
            ? 0
            : (totalSkills / totalCandidates).toFixed(1);

    const latestCandidate =
        candidates.length > 0
            ? [...candidates].sort(
                  (a, b) =>
                      new Date(b.created_at).getTime() -
                      new Date(a.created_at).getTime()
              )[0]
            : null;

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-6 text-xl font-semibold text-slate-800">
                Dashboard Insights
            </h2>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl bg-sky-50 p-5">
                    <p className="text-sm text-slate-500">
                        Average Skills / Candidate
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-sky-700">
                        {averageSkills}
                    </h3>
                </div>

                <div className="rounded-xl bg-emerald-50 p-5">
                    <p className="text-sm text-slate-500">
                        Freshers
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-emerald-700">
                        {freshers}
                    </h3>
                </div>

                <div className="rounded-xl bg-violet-50 p-5">
                    <p className="text-sm text-slate-500">
                        Experienced Candidates
                    </p>

                    <h3 className="mt-2 text-3xl font-bold text-violet-700">
                        {experienced}
                    </h3>
                </div>

                <div className="rounded-xl bg-amber-50 p-5">
                    <p className="text-sm text-slate-500">
                        Latest Upload
                    </p>

                    <h3 className="mt-2 text-lg font-semibold text-amber-700">
                        {latestCandidate
                            ? new Date(
                                  latestCandidate.created_at
                              ).toLocaleDateString()
                            : "--"}
                    </h3>
                </div>
            </div>
        </div>
    );
}