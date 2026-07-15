export const DATA_REFRESH_EVENT = 'talentflow:data-refreshed';

export const broadcastDataRefresh = () => {
	if (typeof window === 'undefined') {
		return;
	}

	window.dispatchEvent(new Event(DATA_REFRESH_EVENT));
};