import JobRow from './JobRow';

const columns = [
    '',
    'ID',
    'Job Title',
    'Education',
    'Required Skills',
    'Minimum Experience',
    'Created Date',
    'Actions',
];

export default function JobTable({ jobs, onViewJob, selectedJobs, onToggleJob, onToggleAll }) {
	return (
		<div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div className="overflow-x-auto">
				<table className="min-w-full divide-y divide-slate-200">
					<thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur">
    <tr>

        <th className="px-4 py-3">

            <input
                type="checkbox"
                checked={
                    jobs.length > 0 &&
                    selectedJobs.length === jobs.length
                }
                onChange={onToggleAll}
            />

        </th>

        {columns.slice(1).map((column) => (
            <th
                key={column}
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-500"
            >
                {column}
            </th>
        ))}

    </tr>
</thead>
					<tbody className="divide-y divide-slate-200">
						{jobs.map((job) => (
							<JobRow
    key={job.id}
    job={job}
    selected={selectedJobs.includes(job.id)}
    onToggle={() => onToggleJob(job.id)}
    onView={() => onViewJob(job.id)}
/>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}