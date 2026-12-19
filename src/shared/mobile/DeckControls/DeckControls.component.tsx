import clsx from "clsx";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Icon } from "@shared/Icon";
import linkStyles from "@shared/nodes/LinkNode/linkNode.module.scss";
import switchStyles from "@shared/nodes/SwitchNode/switchNode.module.scss";
import type { DeckControlsProps } from "../mobile.types";
import styles from "./deckControls.module.scss";

export const DeckControls = ({ canStepMedia, liveUrl, pressedKey, onMediaPrev, onMediaNext, onLive }: DeckControlsProps) => {
	const { t } = useTranslation();

	return (
		<footer className={styles["deck-controls"]}>
			<div className={styles["deck-controls__group"]}>
				<span className={styles["deck-controls__label"]}>{t("node.switch")}</span>
				<div className={styles["deck-controls__keys"]}>
					<span className={switchStyles["switch-node__key-housing"]}>
						<button
							className={switchStyles["switch-node__keycap"]}
							type="button"
							disabled={!canStepMedia}
							data-pressed={pressedKey === "media-prev" ? "true" : undefined}
							aria-label={t("control.previous")}
							onClick={onMediaPrev}
						>
							<Icon icon={ArrowLeft} size={20} className={switchStyles["switch-node__icon"]} />
						</button>
					</span>
					<span className={switchStyles["switch-node__key-housing"]}>
						<button
							className={switchStyles["switch-node__keycap"]}
							type="button"
							disabled={!canStepMedia}
							data-pressed={pressedKey === "media-next" ? "true" : undefined}
							aria-label={t("control.next")}
							onClick={onMediaNext}
						>
							<Icon icon={ArrowRight} size={20} className={switchStyles["switch-node__icon"]} />
						</button>
					</span>
				</div>
			</div>

			<div className={clsx(styles["deck-controls__group"], styles["deck-controls__group--grow"])}>
				<span className={styles["deck-controls__label"]}>{t("node.link")}</span>
				<span className={clsx(linkStyles["link-node__key-housing"], styles["deck-controls__open-housing"])}>
					<button
						className={clsx(linkStyles["link-node__keycap"], styles["deck-controls__open-btn"])}
						type="button"
						disabled={!liveUrl}
						data-pressed={pressedKey === "live" ? "true" : undefined}
						aria-label={t("control.open")}
						title={t("control.open")}
						onClick={onLive}
					>
						<span className={linkStyles["link-node__keycap-text"]}>OPEN LIVE</span>
					</button>
				</span>
			</div>
		</footer>
	);
};
