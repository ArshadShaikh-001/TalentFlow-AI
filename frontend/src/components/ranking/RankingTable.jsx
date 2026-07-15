import RankingRow from './RankingRow';

const columns = ['Rank', 'Candidate Name', 'Overall Score', 'Skill Match %', 'Matched Skills', 'Missing Skills'];

export default function RankingTable({ rankedCandidates }) {
	return (
		<div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
			<div className="overflow-x-auto">
				<table className="min-w-full divide-y divide-slate-200">
					<thead className="sticky top-0 z-10 bg-slate-100/95 backdrop-blur">
						<tr>
							{columns.map((column) => (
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
						{rankedCandidates.map((candidate) => (
							<RankingRow key={candidate.candidate_id} candidate={candidate} />
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}