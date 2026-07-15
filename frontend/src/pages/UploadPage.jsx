import { useMemo, useRef, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiUploadCloud, FiX } from 'react-icons/fi';

import LoadingSpinner from '../components/candidates/LoadingSpinner';
import { broadcastDataRefresh } from '../utils/dataRefresh';
import { parseJobDocument, parseResumeDocument, uploadDocuments } from '../services/uploadService';

function isPdfFile(file) {
	return Boolean(file) && file.type === 'application/pdf' && file.name.toLowerCase().endsWith('.pdf');
}

function formatFileSize(bytes) {
	if (!bytes) {
		return '0 KB';
	}

	if (bytes < 1024 * 1024) {
		return `${Math.max(1, Math.round(bytes / 1024))} KB`;
	}

	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Notification({ variant, message, onDismiss }) {
	const styles =
		variant === 'success'
			? 'border-emerald-200 bg-emerald-50 text-emerald-800'
			: 'border-rose-200 bg-rose-50 text-rose-700';
	const Icon = variant === 'success' ? FiCheckCircle : FiAlertCircle;

	return (
		<div role="alert" className={`flex items-start justify-between gap-4 rounded-2xl border px-4 py-3 shadow-sm ${styles}`}>
			<div className="flex items-start gap-3">
				<Icon className="mt-0.5 text-lg" />
				<p className="whitespace-pre-line text-sm font-medium">{message}</p>
			</div>
			<button type="button" onClick={onDismiss} className="rounded-full p-1 transition hover:bg-white/60" aria-label="Dismiss notification">
				<FiX />
			</button>
		</div>
	);
}

function FileList({ title, files, onRemove, emptyLabel, disabled }) {
	return (
		<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
			<div className="flex items-center justify-between gap-3">
				<h2 className="text-lg font-semibold text-slate-900">{title}</h2>
				<span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">{files.length} selected</span>
			</div>
			{files.length > 0 ? (
				<ul className="mt-4 space-y-3">
					{files.map((file) => (
						<li key={`${file.name}-${file.size}`} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-inset ring-slate-200">
							<div className="min-w-0">
								<p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
								<p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
							</div>
							{onRemove ? (
								<button
									type="button"
									onClick={() => onRemove(file)}
									disabled={disabled}
									className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
									aria-label={`Remove ${file.name}`}
								>
									<FiX />
								</button>
							) : null}
						</li>
					))}
				</ul>
			) : (
				<p className="mt-4 text-sm text-slate-500">{emptyLabel}</p>
			)}
		</div>
	);
}

function ProgressBar({ value }) {
	return (
		<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
			<div className="flex items-center justify-between gap-3">
				<h2 className="text-lg font-semibold text-slate-900">Upload Progress</h2>
				<p className="text-sm font-semibold text-slate-700">{value}%</p>
			</div>
			<div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
				<div className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 transition-all" style={{ width: `${value}%` }} />
			</div>
		</div>
	);
}

export default function UploadPage() {
	const [resumeFiles, setResumeFiles] = useState([]);
	const [jobDescriptionFile, setJobDescriptionFile] = useState(null);
	const [isUploading, setIsUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	const [notification, setNotification] = useState({ type: '', message: '' });
	const resumeInputRef = useRef(null);
	const jobInputRef = useRef(null);

	const fileCounts = useMemo(() => ({
		resumeCount: resumeFiles.length,
		jobSelected: Boolean(jobDescriptionFile),
	}), [resumeFiles.length, jobDescriptionFile]);

	const showNotification = (type, message) => {
		setNotification({ type, message });
	};

	const dismissNotification = () => setNotification({ type: '', message: '' });

	const resetForm = () => {
		setResumeFiles([]);
		setJobDescriptionFile(null);
		setUploadProgress(0);
		if (resumeInputRef.current) {
			resumeInputRef.current.value = '';
		}
		if (jobInputRef.current) {
			jobInputRef.current.value = '';
		}
	};

	const handleResumeChange = (event) => {
		if (isUploading) {
			return;
		}

		const selectedFiles = Array.from(event.target.files || []);
		const invalidFiles = selectedFiles.filter((file) => !isPdfFile(file));

		if (invalidFiles.length > 0) {
			showNotification('error', 'Only PDF files are allowed for resume uploads.');
			event.target.value = '';
			return;
		}

		setResumeFiles(selectedFiles);
		dismissNotification();
	};

	const handleJobChange = (event) => {
		if (isUploading) {
			return;
		}

		const selectedFile = event.target.files?.[0] || null;
		if (selectedFile && !isPdfFile(selectedFile)) {
			showNotification('error', 'The job description must be a PDF file.');
			event.target.value = '';
			setJobDescriptionFile(null);
			return;
		}

		setJobDescriptionFile(selectedFile);
		dismissNotification();
	};

	const removeResumeFile = (fileToRemove) => {
		if (isUploading) {
			return;
		}

		setResumeFiles((currentFiles) => currentFiles.filter((file) => file !== fileToRemove));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();

		if (isUploading) {
			return;
		}

		if (resumeFiles.length === 0) {
			showNotification('error', 'Please select at least one resume PDF.');
			return;
		}

		if (!jobDescriptionFile) {
			showNotification('error', 'Please select one job description PDF.');
			return;
		}

		try {
			setIsUploading(true);
			setUploadProgress(0);
			dismissNotification();

			await uploadDocuments({
				resumes: resumeFiles,
				jobDescription: jobDescriptionFile,
				onUploadProgress: (progressEvent) => {
					if (!progressEvent.total) {
						return;
					}

					const percentage = Math.round((progressEvent.loaded * 100) / progressEvent.total);
					setUploadProgress(Math.min(100, percentage));
				},
			});

			const resumeResults = await Promise.allSettled(resumeFiles.map((resumeFile) => parseResumeDocument(resumeFile)));
			const failedResumeNames = [];
			let successfulCount = 0;

			resumeResults.forEach((result, index) => {
				if (result.status === 'fulfilled') {
					successfulCount += 1;
					return;
				}

				failedResumeNames.push(resumeFiles[index].name);
			});

			let jobParseSucceeded = false;
			let jobParseErrorMessage = '';
			try {
				await parseJobDocument(jobDescriptionFile);
				jobParseSucceeded = true;
				successfulCount += 1;
			} catch (jobError) {
				jobParseErrorMessage = jobError?.response?.data?.detail || jobError?.response?.data?.message || 'The job description failed to parse.';
			}

			const totalOperations = resumeFiles.length + 1;
			const failedCount = totalOperations - successfulCount;
			setUploadProgress(100);
			broadcastDataRefresh();

			if (failedCount === 0 && jobParseSucceeded && failedResumeNames.length === 0) {
				showNotification('success', 'Upload completed successfully.');
				resetForm();
				return;
			}

			const summaryLines = [
				'Upload completed with some failures.',
				`Uploaded: ${totalOperations}`,
				`Successful: ${successfulCount}`,
				`Failed: ${failedCount}`,
			];

			if (failedResumeNames.length > 0) {
				summaryLines.push('', 'Failed resumes:', ...failedResumeNames.map((fileName) => `- ${fileName}`));
			}

			if (!jobParseSucceeded) {
				summaryLines.push('', `Job description failed: ${jobDescriptionFile.name}`);
				summaryLines.push(jobParseErrorMessage);
			}

			showNotification('error', summaryLines.join('\n'));
		} catch (error) {
			const apiMessage = error?.response?.data?.detail || error?.response?.data?.message;
			showNotification('error', apiMessage || 'Unable to upload files right now. Please try again.');
		} finally {
			setIsUploading(false);
		}
	};

	return (
		<section className="space-y-6">
			<div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-900 px-6 py-6 text-white shadow-sm">
				<p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-200">Document Upload</p>
				<h1 className="mt-2 text-3xl font-semibold tracking-tight">Resume Upload</h1>
				<p className="mt-2 max-w-3xl text-sm text-slate-200">
					Upload resume PDFs and one job description PDF to trigger backend parsing and persistence.
				</p>
			</div>

			{notification.message ? (
				<Notification variant={notification.type} message={notification.message} onDismiss={dismissNotification} />
			) : null}

			{isUploading ? <LoadingSpinner message="Uploading files..." compact /> : null}

			<form onSubmit={handleSubmit} className="space-y-6">
				<div className="grid gap-6 xl:grid-cols-2">
					<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
						<div className="flex items-center justify-between gap-3">
							<div>
								<h2 className="text-lg font-semibold text-slate-900">Resumes</h2>
								<p className="mt-1 text-sm text-slate-500">Select one or more PDF resumes.</p>
							</div>
							<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
								{fileCounts.resumeCount} files
							</span>
						</div>
						<label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-sky-300 hover:bg-sky-50/50">
							<FiUploadCloud className="text-3xl text-sky-600" />
							<span className="mt-3 text-sm font-semibold text-slate-900">Choose resume PDFs</span>
							<span className="mt-1 text-sm text-slate-500">PDF only, multiple files allowed.</span>
							<input
								ref={resumeInputRef}
								type="file"
								accept="application/pdf,.pdf"
								multiple
								onChange={handleResumeChange}
								disabled={isUploading}
								className="sr-only"
							/>
						</label>
					</div>

					<div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
						<div className="flex items-center justify-between gap-3">
							<div>
								<h2 className="text-lg font-semibold text-slate-900">Job Description</h2>
								<p className="mt-1 text-sm text-slate-500">Select one job description PDF.</p>
							</div>
							<span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
								{fileCounts.jobSelected ? 'Selected' : 'Required'}
							</span>
						</div>
						<label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-sky-300 hover:bg-sky-50/50">
							<FiUploadCloud className="text-3xl text-sky-600" />
							<span className="mt-3 text-sm font-semibold text-slate-900">Choose job PDF</span>
							<span className="mt-1 text-sm text-slate-500">Exactly one PDF required.</span>
							<input
								ref={jobInputRef}
								type="file"
								accept="application/pdf,.pdf"
								onChange={handleJobChange}
								disabled={isUploading}
								className="sr-only"
							/>
						</label>
					</div>
				</div>

				<div className="grid gap-6 xl:grid-cols-2">
					<FileList
						title="Selected Resumes"
						files={resumeFiles}
						onRemove={removeResumeFile}
						emptyLabel="No resume files selected yet."
						disabled={isUploading}
					/>
					<FileList
						title="Selected Job Description"
						files={jobDescriptionFile ? [jobDescriptionFile] : []}
						onRemove={() => setJobDescriptionFile(null)}
						emptyLabel="No job description selected yet."
						disabled={isUploading}
					/>
				</div>

				{isUploading || uploadProgress > 0 ? <ProgressBar value={uploadProgress} /> : null}

				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<p className="text-sm text-slate-500">PDF files only. The backend stores uploads and validates file type and size.</p>
					<button
						type="submit"
						disabled={isUploading || resumeFiles.length === 0 || !jobDescriptionFile}
						className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
					>
						{isUploading ? 'Uploading...' : 'Upload Documents'}
					</button>
				</div>
			</form>
		</section>
	);
}