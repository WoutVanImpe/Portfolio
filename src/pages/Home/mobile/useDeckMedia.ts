import { useCallback, useEffect, useRef, useState } from "react";
import { getYouTubeEmbedUrl, getYouTubeThumbnailUrl, type Project } from "@shared/data/projects";
import { MEDIA_FADE_MS } from "@shared/nodes/timing";
import type { MediaState } from "@shared/mobile/mobile.types";

interface UseDeckMediaOptions {
	project?: Project;
}

export const useDeckMedia = ({ project }: UseDeckMediaOptions) => {
	const [mediaIndex, setMediaIndex] = useState(0);
	const [mediaState, setMediaState] = useState<MediaState>("loading");
	const [renderedMedia, setRenderedMedia] = useState<Project["media"][number] | undefined>(undefined);
	const [mediaFading, setMediaFading] = useState(false);
	const hasMediaMountedRef = useRef(false);

	const media = project?.media[mediaIndex];
	const mediaCount = project?.media.length ?? 0;

	useEffect(() => {
		setMediaIndex(0);
	}, [project?.id]);

	useEffect(() => {
		if (!hasMediaMountedRef.current) {
			hasMediaMountedRef.current = true;
			setRenderedMedia(media);
			return;
		}
		if (renderedMedia?.src === media?.src && renderedMedia?.type === media?.type) return;
		setMediaFading(true);
		const timer = window.setTimeout(() => {
			setRenderedMedia(media);
			setMediaState("loading");
		}, MEDIA_FADE_MS);
		return () => window.clearTimeout(timer);
	}, [media, renderedMedia]);

	const isYouTube = renderedMedia?.type === "youtube";
	const youtubeEmbedUrl = isYouTube ? getYouTubeEmbedUrl(renderedMedia.src) : null;
	const youtubePosterUrl = isYouTube ? getYouTubeThumbnailUrl(renderedMedia.src) : null;
	const youtubeUnavailable = isYouTube && !youtubeEmbedUrl;
	const hasMediaError = mediaState === "error" || youtubeUnavailable;

	const revealMedia = useCallback(() => {
		setMediaState("ready");
		setMediaFading(false);
	}, []);
	const failMedia = useCallback(() => {
		setMediaState("error");
		setMediaFading(false);
	}, []);
	const resetMedia = useCallback(() => setMediaIndex(0), []);

	const stepMedia = useCallback(
		(delta: number) => {
			if (mediaCount <= 1) return;
			setMediaIndex((current) => (current + delta + mediaCount) % mediaCount);
		},
		[mediaCount],
	);
	const showPrevMedia = useCallback(() => stepMedia(-1), [stepMedia]);
	const showNextMedia = useCallback(() => stepMedia(1), [stepMedia]);

	return {
		renderedMedia,
		mediaState,
		mediaFading,
		hasMediaError,
		youtubeEmbedUrl,
		youtubePosterUrl,
		youtubeUnavailable,
		revealMedia,
		failMedia,
		resetMedia,
		showPrevMedia,
		showNextMedia,
	};
};
