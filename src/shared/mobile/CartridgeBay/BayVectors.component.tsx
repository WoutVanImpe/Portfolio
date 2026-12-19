import clsx from "clsx";
import type { BayVectorsProps } from "../mobile.types";
import styles from "./cartridgeBay.module.scss";

export const BayVectors = ({ swipeLabel }: BayVectorsProps) => (
	<>
		<svg className={styles["bay__frame"]} viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
			<defs>
				<linearGradient id="bezel-top" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0%" stopColor="var(--bay-bezel-top-0, #6c6c72)" />
					<stop offset="45%" stopColor="var(--bay-bezel-top-1, #4c4c52)" />
					<stop offset="100%" stopColor="var(--bay-bezel-top-2, #323236)" />
				</linearGradient>
			</defs>

			<path
				d="M0,0 L400,0 L400,14 L390,24 L366,24 L354,34 L214,34 L200,23 L186,34 L46,34 L34,24 L10,24 L0,14 Z"
				fill="url(#bezel-top)"
			/>
			<path
				d="M0,14 L10,24 L34,24 L46,34 L186,34 L200,23 L214,34 L354,34 L366,24 L390,24 L400,14"
				fill="none"
				stroke="var(--bay-bezel-stroke, rgba(255,255,255,0.22))"
				strokeWidth="1.2"
			/>
		</svg>

		<span className={styles["bay__swipe-hint"]} aria-hidden="true">
			{swipeLabel}
		</span>

		<span className={clsx(styles["bay__screw"], styles["bay__screw--tl"])} aria-hidden="true" />
		<span className={clsx(styles["bay__screw"], styles["bay__screw--tr"])} aria-hidden="true" />
	</>
);
