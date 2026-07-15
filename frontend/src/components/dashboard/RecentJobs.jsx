import { Link } from "react-router-dom";

export default function RecentJobs({ jobs = [] }) {
    const latestJobs = [...jobs]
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
                    Latest Jobs
                </h2>

                <Link
                    to="/jobs"
                    className="text-sm font-medium text-sky-600 hover:text-sky-700"
                >
                    View All →
                </Link>
            </div>

            <div className="space-y-4">
                {latestJobs.map((job) => (
                    <div
                        key={job.id}
                        className="rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50"
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="font-semibold text-slate-800">
                                    {job.job_title}
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    {job.education}
                                </p>

                                <p className="mt-2 text-xs text-slate-400">
                                    {job.minimum_experience} years experience
                                </p>
                            </div>

                            <p className="text-xs text-slate-400">
                                {new Date(job.created_at).toLocaleDateString()}
                            </p>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            {job.required_skills
                                ?.slice(0, 4)
                                .map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700"
                                    >
                                        {skill}
                                    </span>
                                ))}

                            {job.required_skills?.length > 4 && (
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                                    +{job.required_skills.length - 4} more
                                </span>
                            )}
                        </div>
                    </div>
                ))}

                {latestJobs.length === 0 && (
                    <p className="text-center text-slate-500">
                        No jobs available.
                    </p>
                )}
            </div>
        </div>
    );
}