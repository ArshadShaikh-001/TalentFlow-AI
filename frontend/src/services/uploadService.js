import { api } from './api';

export const uploadDocuments = async ({ resumes, jobDescription, onUploadProgress }) => {
	const formData = new FormData();

	resumes.forEach((resumeFile) => {
		formData.append('resumes', resumeFile);
	});

	formData.append('job_description', jobDescription);

	const response = await api.post('/upload', formData, {
		headers: {
			'Content-Type': 'multipart/form-data',
		},
		onUploadProgress,
	});

	return response.data;
};

const uploadFileForParser = async (endpoint, file) => {
	const formData = new FormData();
	formData.append('upload', file);

	const response = await api.post(endpoint, formData, {
		headers: {
			'Content-Type': 'multipart/form-data',
		},
	});

	return response.data;
};

export const parseResumeDocument = async (resumeFile) => uploadFileForParser('/parser/parse', resumeFile);

export const parseJobDocument = async (jobFile) => uploadFileForParser('/parser/job', jobFile);