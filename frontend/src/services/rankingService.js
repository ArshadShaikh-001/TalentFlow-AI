import { api } from './api';

export const fetchRankedCandidates = (jobId) => api.get(`/rank/${jobId}`);