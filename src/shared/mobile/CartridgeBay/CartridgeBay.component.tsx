import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { CartridgeBayProps } from "../mobile.types";
import { useCarousel } from "../useCarousel";
import { BayVectors } from "./BayVectors.component";
import { Cartridge } from "./Cartridge.component";
import styles from "./cartridgeBay.module.scss";

export const CartridgeBay = ({
	projects,
	selectedProjectId,
	selectedIndex,
	language,
	swipeLabel,
	onSelectProject,
}: CartridgeBayProps) => {
	const { t } = useTranslation();
	const loopedProjects = useMemo(() => {
		if (projects.length <= 1) return projects;
		return [...projects, ...projects, ...projects];
	}, [projects]);
	const carousel = useCarousel({ projects, selectedProjectId, selectedIndex, onSelectProject });

	return (
		<section className={styles["bay"]} aria-label="Projects">
			<div className={styles["bay__head"]}>
				<span className={styles["bay__label"]}>CARTRIDGES</span>
				<span className={styles["bay__readout"]}>
					{String(projects.length > 0 ? selectedIndex + 1 : 0).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
				</span>
			</div>
			<div className={styles["bay__viewport"]}>
				<BayVectors swipeLabel={swipeLabel} />
				<div
					className={styles["bay__track"]}
					ref={carousel.trackRef}
					role="listbox"
					aria-label={t("mobile.projects")}
					onScroll={carousel.handleScroll}
					onPointerDown={carousel.handlePointerDown}
					onPointerMove={carousel.handlePointerMove}
					onPointerUp={carousel.handlePointerUp}
					onPointerCancel={carousel.handlePointerCancel}
				>
					{loopedProjects.map((project, index) => (
						<Cartridge
							key={`${project.id}-${index}`}
							project={project}
							active={project.id === selectedProjectId}
							language={language}
							onClick={() => {
								if (carousel.shouldSuppressClick()) return;
								onSelectProject(project.id);
							}}
						/>
					))}
				</div>
			</div>
		</section>
	);
};
