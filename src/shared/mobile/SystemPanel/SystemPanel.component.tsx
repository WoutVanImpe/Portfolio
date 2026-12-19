import { useId } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import type { CategoryFilter, SystemPanelProps } from "../mobile.types";
import { FILTER_ORDER } from "../mobileDeck.utils";
import styles from "./systemPanel.module.scss";

export const SystemPanel = ({
	language,
	onLanguageChange,
	theme,
	onThemeChange,
	activeCategory,
	categoryLabel,
	categoryCount,
	onStepCategory,
}: SystemPanelProps) => {
	const { t } = useTranslation();
	const langSwitchId = useId();
	const themeSwitchId = useId();

	const activePipIndex = Math.max(0, FILTER_ORDER.indexOf(activeCategory));

	const switches = [
		{
			id: langSwitchId,
			label: t("node.language"),
			leftText: "NL",
			rightText: "EN",
			checked: language === "en",
			onLeft: () => onLanguageChange("nl"),
			onRight: () => onLanguageChange("en"),
		},
		{
			id: themeSwitchId,
			label: t("node.theme"),
			leftText: t("mobile.light"),
			rightText: t("mobile.dark"),
			checked: theme === "dark",
			onLeft: () => onThemeChange("light"),
			onRight: () => onThemeChange("dark"),
		},
	];

	const stepButtons = [
		{ dir: -1, glyph: "‹", ariaSuffix: "previous" },
		{ dir: 1, glyph: "›", ariaSuffix: "next" },
	] as const;

	return (
		<section className={styles["system"]} aria-label="System">
			<div className={styles["system__left"]}>
				{switches.map(({ id, label, leftText, rightText, checked, onLeft, onRight }) => (
					<div key={id} className={styles["system__switch-unit"]}>
						<span className={styles["system__label"]}>{label}</span>

						<div className={styles["system__hardware-switch"]}>
							<button
								type="button"
								className={clsx(styles["system__side-label"], styles["system__side-label--left"])}
								onClick={onLeft}
							>
								{leftText}
							</button>

							<div className={styles["system__switch"]}>
								<input
									id={id}
									type="checkbox"
									checked={checked}
									onChange={(e) => (e.target.checked ? onRight() : onLeft())}
									aria-label={label}
								/>
								<label className={styles["system__toggle"]} htmlFor={id}>
									<i />
								</label>
							</div>

							<button
								type="button"
								className={clsx(styles["system__side-label"], styles["system__side-label--right"])}
								onClick={onRight}
							>
								{rightText}
							</button>
						</div>
					</div>
				))}
			</div>

			<div className={styles["system__right"]}>
				<div className={styles["system__switch-head"]}>
					<span className={styles["system__label"]}>{t("mobile.filter")}</span>
					<span className={styles["system__hardware-code"]}>BNK-01</span>
				</div>

				<div className={styles["system__filter-module"]}>
					<div className={styles["system__filter-readout"]}>
						<div className={styles["system__filter-readout-top"]}>
							<span className={styles["system__filter-value"]}>{categoryLabel}</span>
							<span className={styles["system__filter-count"]}>{String(categoryCount).padStart(2, "0")}</span>
						</div>
						<div className={styles["system__filter-pips"]} aria-hidden="true">
							{FILTER_ORDER.map((cat: CategoryFilter, idx) => (
								<span
									key={cat}
									className={clsx(styles["system__pip"], idx === activePipIndex && styles["system__pip--active"])}
								/>
							))}
						</div>
					</div>

					<div className={styles["system__filter-steps"]}>
						{stepButtons.map(({ dir, glyph, ariaSuffix }) => (
							<div key={dir} className={styles["system__step-housing"]}>
								<button
									type="button"
									className={styles["system__step-btn"]}
									aria-label={`${t("mobile.filter")} ${ariaSuffix}`}
									onClick={() => onStepCategory(dir)}
								>
									<span className={styles["system__step-glyph"]}>{glyph}</span>
								</button>
							</div>
						))}
					</div>
				</div>
			</div>
		</section>
	);
};
