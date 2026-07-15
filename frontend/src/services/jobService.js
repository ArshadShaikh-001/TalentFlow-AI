import { api } from './api';

export const fetchJobs = () => api.get('/jobs');
export const fetchJobById = (jobId) => api.get(`/jobs/${jobId}`);
export const createJob = (jobPayload) => api.post('/jobs', jobPayload);