import CandidateRow from './CandidateRow';

const columns = [
    '',
    'ID',
    'Candidate Name',
    'Email',
    'Phone',
    'Education',
    'Experience',
    'Created Date',
    'Actions',
];
export default function CandidateTable({
    candidates,
    selectedCandidates,
    onToggleCandidate,
    onToggleAll,
    onViewCandidate,
}) {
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
                candidates.length > 0 &&
                selectedCandidates.length === candidates.length
            }
            onChange={onToggleAll}
            className="h-4 w-4 rounded border-slate-300 text-sky-600"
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
    {candidates.map((candidate) => (
        <CandidateRow
            key={candidate.id}
            candidate={candidate}
            selected={selectedCandidates.includes(candidate.id)}
            onToggle={() => onToggleCandidate(candidate.id)}
            onView={() => onViewCandidate(candidate.id)}
        />
    ))}
</tbody>
				</table>
			</div>
		</div>
	);
}