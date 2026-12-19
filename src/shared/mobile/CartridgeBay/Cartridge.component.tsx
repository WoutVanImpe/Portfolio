import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { localize } from "@/i18n/localize";
import { getProjectCode } from "../mobileDeck.utils";
import type { CartridgeProps } from "../mobile.types";
import styles from "./cartridgeBay.module.scss";

export const Cartridge = ({ project, active, language, onClick }: CartridgeProps) => {
	const { t } = useTranslation();

	return (
		<button
			type="button"
			className={clsx(styles["cartridge"], active && styles["cartridge--active"])}
			onClick={onClick}
			aria-pressed={active}
		>
			<span className={styles["cartridge__hardware"]}>
				<span className={styles["cartridge__top"]} aria-hidden="true" />
				<span className={styles["cartridge__header"]}>
					<span className={styles["cartridge__header-overlay"]}>
						<span className={styles["cartridge__brand"]}>
							<span className={styles["cartridge__code"]}>{getProjectCode(project.id)}</span>
						</span>
					</span>
				</span>
				<span className={styles["cartridge__body"]}>
					<span className={styles["cartridge__end"]} aria-hidden="true" />
					<span className={styles["cartridge__label-container"]}>
						<span className={styles["cartridge__gap"]}>
							<span className={styles["cartridge__label"]}>
								<span className={styles["cartridge__title"]}>{localize(project.title, language)}</span>
								<span className={styles["cartridge__meta"]}>
									{project.categories.map((category) => t(`category.${category}`)).join(" / ")}
								</span>
							</span>
						</span>
						<span className={styles["cartridge__arrow"]} aria-hidden="true" />
					</span>
					<span className={styles["cartridge__end"]} aria-hidden="true" />
				</span>
			</span>
		</button>
	);
};
