import { api } from './api';

export const fetchRankedCandidates = async (jobId) => {
	const response = await api.get(`/rank/${jobId}`);
	return response.data;
};