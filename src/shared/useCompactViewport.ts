import { useEffect, useState } from "react";

export const COMPACT_VIEWPORT_QUERY = "(max-width: 599.98px), (max-height: 549.98px)";

export const useCompactViewport = (): boolean => {
	const [isCompactViewport, setIsCompactViewport] = useState(() => window.matchMedia(COMPACT_VIEWPORT_QUERY).matches);

	useEffect(() => {
		const query = window.matchMedia(COMPACT_VIEWPORT_QUERY);
		const update = (event: MediaQueryListEvent) => setIsCompactViewport(event.matches);

		setIsCompactViewport(query.matches);
		query.addEventListener("change", update);

		return () => query.removeEventListener("change", update);
	}, []);

	return isCompactViewport;
};
