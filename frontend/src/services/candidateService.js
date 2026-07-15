import { api } from './api';

export const fetchCandidates = () => api.get('/candidates');
export const fetchCandidateById = (candidateId) => api.get(`/candidates/${candidateId}`);
export const createCandidate = (candidatePayload) => api.post('/candidates', candidatePayload);