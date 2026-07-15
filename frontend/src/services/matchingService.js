import { api } from './api';

export const matchCandidateToJob = ({ candidateId, jobId }) =>
	api.get(`/match/${candidateId}/${jobId}`);