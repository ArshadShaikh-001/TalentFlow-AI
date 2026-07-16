import { api } from './api';

export const fetchJobs = async () => {
	const response = await api.get('/jobs');
	return response.data;
};

export const fetchJobById = async (jobId) => {
	const response = await api.get(`/jobs/${jobId}`);
	return response.data;
};

export const createJob = (jobPayload) => api.post('/jobs', jobPayload);

export const deleteJobs = async (jobIds) => {
	const response = await api.delete("/jobs/bulk", {
		data: {
			job_ids: jobIds,
		},
	});

	return response.data;
};