import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "@context/Theme";
import { localize, normalizeLanguage, type Language } from "@/i18n/localize";
import { projectMatchesCategory, projects } from "@shared/data/projects";
import { MEDIA_FADE_MS, PRESS_DURATION_MS } from "@shared/nodes/timing";
import {
	CartridgeBay,
	DeckControls,
	DeckHeader,
	DisplayPanel,
	SystemPanel,
	FILTER_ORDER,
	DEFAULT_PROJECT_ID,
	type CategoryFilter,
	type DisplayView,
} from "@shared/mobile";
import styles from "./mobileHandheldDeck.module.scss";
import { useDeckMedia } from "./useDeckMedia";

const MIN_HANDHELD_HEIGHT_QUERY = "(max-height: 539.98px)";

const useIsHandheldTooSmall = () => {
	const [isTooSmall, setIsTooSmall] = useState(() => window.matchMedia(MIN_HANDHELD_HEIGHT_QUERY).matches);

	useEffect(() => {
		const query = window.matchMedia(MIN_HANDHELD_HEIGHT_QUERY);
		const update = (event: MediaQueryListEvent) => setIsTooSmall(event.matches);
		setIsTooSmall(query.matches);
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	return isTooSmall;
};

export const MobileHandheldDeck = () => {
	const { t, i18n } = useTranslation();
	const { theme, setTheme } = useTheme();
	const language = normalizeLanguage(i18n.resolvedLanguage);
	const isTooSmall = useIsHandheldTooSmall();

	const [selectedProjectId, setSelectedProjectId] = useState(DEFAULT_PROJECT_ID);
	const [displayView, setDisplayView] = useState<DisplayView>("media");
	const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
	const [renderedDisplayView, setRenderedDisplayView] = useState<DisplayView>("media");
	const [displayFading, setDisplayFading] = useState(false);
	const [mediaExpanded, setMediaExpanded] = useState(false);
	const hasDisplayMountedRef = useRef(false);
	const [pressedKey, setPressedKey] = useState<string | null>(null);
	const pressTimerRef = useRef<number | null>(null);

	const filteredProjects = useMemo(
		() => projects.filter((project) => activeCategory === "all" || projectMatchesCategory(project, activeCategory)),
		[activeCategory],
	);
	const matchedIndex = filteredProjects.findIndex((project) => project.id === selectedProjectId);
	const selectedFilteredIndex = Math.max(0, matchedIndex);
	const selectedProject = (matchedIndex >= 0 ? filteredProjects[matchedIndex] : filteredProjects[0]) ?? projects[0];

	const {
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
	} = useDeckMedia({ project: selectedProject });

	const selectProject = useCallback(
		(projectId: string) => {
			setSelectedProjectId(projectId);
			setDisplayView("media");
			setMediaExpanded(false);
			resetMedia();
		},
		[resetMedia],
	);

	useEffect(() => {
		if (matchedIndex === -1 && filteredProjects[0]) {
			selectProject(filteredProjects[0].id);
		}
	}, [matchedIndex, filteredProjects, selectProject]);

	useEffect(() => {
		if (!hasDisplayMountedRef.current) {
			hasDisplayMountedRef.current = true;
			setRenderedDisplayView(displayView);
			return;
		}
		if (renderedDisplayView === displayView) return;
		setDisplayFading(true);
		const timer = window.setTimeout(() => {
			setRenderedDisplayView(displayView);
			setDisplayFading(false);
		}, MEDIA_FADE_MS);
		return () => window.clearTimeout(timer);
	}, [displayView, renderedDisplayView]);

	useEffect(() => {
		setMediaExpanded(false);
	}, [renderedDisplayView, renderedMedia?.src, renderedMedia?.type]);

	useEffect(
		() => () => {
			if (pressTimerRef.current !== null) window.clearTimeout(pressTimerRef.current);
		},
		[],
	);

	const press = (key: string, action: () => void) => {
		setPressedKey(key);
		if (pressTimerRef.current !== null) window.clearTimeout(pressTimerRef.current);
		pressTimerRef.current = window.setTimeout(() => setPressedKey(null), PRESS_DURATION_MS);
		action();
	};

	const stepCategory = (delta: number) => {
		const currentIndex = FILTER_ORDER.indexOf(activeCategory);
		const nextIndex = (currentIndex + delta + FILTER_ORDER.length) % FILTER_ORDER.length;
		const next = FILTER_ORDER[nextIndex] ?? "all";
		setActiveCategory(next);
		const fallback = projects.find((project) => next === "all" || projectMatchesCategory(project, next));
		if (fallback) selectProject(fallback.id);
	};

	const openLive = () => {
		if (!selectedProject?.liveUrl) return;
		window.open(selectedProject.liveUrl, "_blank", "noopener,noreferrer");
	};

	const changeLanguage = (nextLanguage: Language) => {
		void i18n.changeLanguage(nextLanguage);
	};

	const canExpandMedia = !youtubeUnavailable && (renderedMedia?.type === "image" || renderedMedia?.type === "video");
	const expandedTitle = renderedMedia?.alt ? localize(renderedMedia.alt, language) : selectedProject ? localize(selectedProject.title, language) : t("display.media");
	const showExpandedMedia = mediaExpanded && canExpandMedia && !!renderedMedia;

	if (isTooSmall) {
		return (
			<main className={styles["deck"]}>
				<div className={styles["deck__fallback"]}>
					<p className={styles["deck__fallback-brand"]}>Wout Van Impe</p>
					<p className={styles["deck__fallback-title"]}>{t("mobile.tooSmall.title")}</p>
					<p className={styles["deck__fallback-message"]}>{t("mobile.tooSmall.message")}</p>
				</div>

				{showExpandedMedia && (
					<div className={styles["deck__lightbox"]} role="dialog" aria-label={expandedTitle}>
						<div className={styles["deck__lightbox-media"]}>
							{renderedMedia.type === "image" ? (
								<img src={renderedMedia.src} alt={expandedTitle} />
							) : (
								<video src={renderedMedia.src} controls aria-label={expandedTitle} autoPlay />
							)}
						</div>
					</div>
				)}
			</main>
		);
	}

	return (
		<main className={styles["deck"]}>
			<div className={styles["deck__surface"]}>
				<DeckHeader />

				<DisplayPanel
					view={displayView}
					renderedView={renderedDisplayView}
					onViewChange={setDisplayView}
					project={selectedProject}
					renderedMedia={renderedMedia}
					youtubeEmbedUrl={youtubeEmbedUrl}
					youtubePosterUrl={youtubePosterUrl}
					youtubeUnavailable={youtubeUnavailable}
					mediaState={mediaState}
					hasMediaError={hasMediaError}
					displayFading={displayFading}
					mediaFading={mediaFading}
					language={language}
					onMediaLoad={revealMedia}
					onMediaError={failMedia}
					onExpandMedia={() => setMediaExpanded(true)}
				/>

				<DeckControls
					canStepMedia={(selectedProject?.media.length ?? 0) > 1}
					liveUrl={selectedProject?.liveUrl}
					pressedKey={pressedKey}
					onMediaPrev={() => press("media-prev", showPrevMedia)}
					onMediaNext={() => press("media-next", showNextMedia)}
					onLive={() => press("live", openLive)}
				/>

				<SystemPanel
					language={language}
					onLanguageChange={changeLanguage}
					theme={theme}
					onThemeChange={setTheme}
					activeCategory={activeCategory}
					categoryLabel={activeCategory === "all" ? t("mobile.all") : t(`category.${activeCategory}`)}
					categoryCount={filteredProjects.length}
					onStepCategory={stepCategory}
				/>

				<CartridgeBay
					projects={filteredProjects}
					selectedProjectId={selectedProject?.id ?? selectedProjectId}
					selectedIndex={selectedFilteredIndex}
					language={language}
					swipeLabel={`← ${t("mobile.swipeCartridge")} →`}
					onSelectProject={selectProject}
				/>
			</div>

			{showExpandedMedia && (
				<div className={styles["deck__lightbox"]} onClick={() => setMediaExpanded(false)} role="dialog" aria-label={expandedTitle}>
					<button type="button" className={styles["deck__lightbox-close"]} onClick={() => setMediaExpanded(false)} aria-label={t("display.media")}>
						{"\u00D7"}
					</button>
					<div className={styles["deck__lightbox-media"]} onClick={(event) => renderedMedia?.type === "video" && event.stopPropagation()}>
						{renderedMedia?.type === "image" ? (
							<img src={renderedMedia.src} alt={expandedTitle} />
						) : (
							<video src={renderedMedia?.src} controls aria-label={expandedTitle} autoPlay />
						)}
					</div>
				</div>
			)}
		</main>
	);
};
