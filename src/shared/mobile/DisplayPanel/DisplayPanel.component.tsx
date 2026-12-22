import { type CSSProperties } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { localize } from "@/i18n/localize";
import type { DisplayPanelProps, DisplayView } from "../mobile.types";
import styles from "./displayPanel.module.scss";

const TABS: DisplayView[] = ["media", "info", "about"];

export const DisplayPanel = ({
	view,
	renderedView,
	onViewChange,
	project,
	renderedMedia,
	youtubeEmbedUrl,
	youtubePosterUrl,
	youtubeUnavailable,
	mediaState,
	hasMediaError,
	displayFading,
	mediaFading,
	language,
	onMediaLoad,
	onMediaError,
	onExpandMedia,
}: DisplayPanelProps) => {
	const { t } = useTranslation();
	const mediaFrameClassName = clsx(styles["display__media-frame"], mediaFading && styles["display__media-frame--fading"]);

	const renderScreenContent = () => {
		if (renderedView === "about") {
			return (
				<div className={styles["display__text-scroll"]}>
					<p>{t("about.body")}</p>
				</div>
			);
		}

		if (renderedView === "info" && project) {
			return (
				<div className={styles["display__text-scroll"]}>
					<p>{localize(project.description, language)}</p>
				</div>
			);
		}

		if (!project || !renderedMedia || youtubeUnavailable) {
			return <p className={styles["display__status"]}>{t("display.empty")}</p>;
		}

		const title = renderedMedia.alt ? localize(renderedMedia.alt, language) : localize(project.title, language);

		if (renderedMedia.type === "youtube" && youtubeEmbedUrl) {
			return (
				<div
					className={mediaFrameClassName}
					style={{ "--poster": youtubePosterUrl ? `url("${youtubePosterUrl}")` : undefined } as CSSProperties}
				>
					{mediaState === "loading" && <p className={styles["display__status"]}>{t("display.loading")}</p>}
					{mediaState === "error" && <p className={styles["display__status"]}>{t("display.error")}</p>}
					<iframe
						src={youtubeEmbedUrl}
						title={title}
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
						allowFullScreen
						loading="lazy"
						referrerPolicy="strict-origin-when-cross-origin"
						onLoad={onMediaLoad}
						onError={onMediaError}
					/>
				</div>
			);
		}

		return (
			<div className={mediaFrameClassName}>
				{mediaState === "loading" && <p className={styles["display__status"]}>{t("display.loading")}</p>}
				{hasMediaError && <p className={styles["display__status"]}>{t("display.error")}</p>}
				{renderedMedia.type === "image" ? (
					<button
						type="button"
						className={styles["display__media-trigger"]}
						onClick={onExpandMedia}
						aria-label={title}
					>
						<img src={renderedMedia.src} alt={title} onLoad={onMediaLoad} onError={onMediaError} />
					</button>
				) : (
					<div className={styles["display__video-wrap"]}>
						<video
							src={renderedMedia.src}
							controls
							aria-label={localize(project.title, language)}
							onLoadedData={onMediaLoad}
							onError={onMediaError}
						/>
						<button
							type="button"
							className={styles["display__expand-btn"]}
							onClick={onExpandMedia}
							aria-label={t("display.media")}
						>
							{"\u2922"}
						</button>
					</div>
				)}
			</div>
		);
	};

	return (
		<section className={styles["display"]}>
			<div className={styles["display__tabs"]} role="tablist" aria-label={t("display.view")}>
				{TABS.map((tab) => (
					<button
						key={tab}
						type="button"
						role="tab"
						aria-selected={view === tab}
						className={clsx(styles["display__tab"], view === tab && styles["display__tab--active"])}
						onClick={() => onViewChange(tab)}
					>
						<span className={styles["display__tab-cap"]}>
							{tab === "about" ? t("mobile.aboutTab") : t(`display.${tab}`)}
						</span>
					</button>
				))}
			</div>

			<div className={styles["display__screen"]}>
				<div className={clsx(styles["display__screen-inner"], displayFading && styles["display__screen-inner--fading"])}>
					{renderScreenContent()}
				</div>
			</div>
		</section>
	);
};
