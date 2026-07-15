import { api } from './api';

export const fetchCandidates = async () => {
	const response = await api.get('/candidates');
	return response.data;
};

export const fetchCandidateById = async (candidateId) => {
	const response = await api.get(`/candidates/${candidateId}`);
	return response.data;
};

export const createCandidate = (candidatePayload) => api.post('/candidates', candidatePayload);

export const deleteCandidates = async (candidateIds) => {
	const response = await api.delete('/candidates/bulk', {
		data: {
			candidate_ids: candidateIds,
		},
	});

	return response.data;
};