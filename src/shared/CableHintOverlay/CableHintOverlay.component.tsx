import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type FC } from "react";
import { createPortal } from "react-dom";
import styles from "./cableHintOverlay.module.scss";

export interface HintTarget {
	key: string;
	selector: string;
	color: string;
}

export interface HintLine {
	from: string;
	to: string;
}

export type CalloutSide = "top" | "bottom" | "left" | "right";

export interface HintCallout {
	key: string;
	targets: string[];
	title: string;
	body: string;
	side: CalloutSide;
	color: string;
}

interface CableHintOverlayProps {
	visible: boolean;
	mode: "onboarding" | "guide";
	onDismiss: () => void;
	message: string;
	callouts: HintCallout[];
	cornerTitle: string;
	cornerBody: string;
	cornerColor: string;
	label: string;
}

interface HoleRect {
	x: number;
	y: number;
	width: number;
	height: number;
	rx: number;
	color: string;
}

interface HintLayout {
	holes: Record<string, HoleRect>;
	viewportWidth: number;
	viewportHeight: number;
}

interface Box {
	key: string;
	centerX: number;
	centerY: number;
	width: number;
	height: number;
	color: string;
	title: string;
	body: string;
}

const HOLE_PADDING = 12;
const HOLE_RADIUS = 10;
const FADE_DURATION_MS = 400;
const BOX_WIDTH = 260;
const BOX_HEIGHT = 112;
const BOX_MARGIN = 10;
const EDGE = 12;
const CORNER_LEFT = 34 + EDGE;
const CORNER_BOTTOM = 22 + EDGE;
const DEFAULT_COLOR = "var(--cable-hint-focus)";

const ONBOARDING_TARGETS: HintTarget[] = [
	{ key: "project", selector: '[data-handleid="sproutspot-0-source"]', color: DEFAULT_COLOR },
	{ key: "display", selector: '[data-handleid="display-1-media-target"]', color: DEFAULT_COLOR },
];

const ONBOARDING_LINES: HintLine[] = [{ from: "project", to: "display" }];

const GUIDE_TARGETS: HintTarget[] = [
	{ key: "filterSource", selector: '[data-handleid="filter-3-0-source"]', color: "var(--cable-yellow)" },
	{ key: "filterTarget", selector: '[data-handleid="filterItem-4-0-target"]', color: "var(--cable-yellow)" },
	{ key: "themeSource", selector: '[data-handleid="theme-9-0-source"]', color: "var(--cable-orange)" },
	{ key: "themeTarget", selector: '[data-handleid="themeItem-10-0-target"]', color: "var(--cable-orange)" },
	{ key: "languageSource", selector: '[data-handleid="language-5-0-source"]', color: "var(--cable-green)" },
	{ key: "languageTarget", selector: '[data-handleid="languageItem-6-0-target"]', color: "var(--cable-green)" },
	{ key: "projectSource", selector: '[data-handleid="sproutspot-0-source"]', color: "var(--cable-purple)" },
	{ key: "fxTarget", selector: '[data-handleid="displayFilter-2-0-target"]', color: "var(--cable-purple)" },
	{ key: "fxSource", selector: '[data-handleid="displayFilter-2-0-source"]', color: "var(--cable-purple)" },
	{ key: "displayTarget", selector: '[data-handleid="display-1-media-target"]', color: "var(--cable-purple)" },
	{ key: "rotary", selector: '[data-hint="display-rotary"]', color: "var(--cable-blue)" },
];

const GUIDE_LINES: HintLine[] = [
	{ from: "filterSource", to: "filterTarget" },
	{ from: "themeSource", to: "themeTarget" },
	{ from: "languageSource", to: "languageTarget" },
	{ from: "projectSource", to: "fxTarget" },
	{ from: "fxSource", to: "displayTarget" },
];

const getHole = (target: HintTarget): HoleRect | undefined => {
	const element = document.querySelector<HTMLElement>(target.selector);
	if (!element) return undefined;

	const rect = element.getBoundingClientRect();
	if (!rect.width || !rect.height) return undefined;

	return {
		x: rect.left - HOLE_PADDING,
		y: rect.top - HOLE_PADDING,
		width: rect.width + HOLE_PADDING * 2,
		height: rect.height + HOLE_PADDING * 2,
		rx: HOLE_RADIUS,
		color: target.color,
	};
};

const getLayout = (targets: HintTarget[]): HintLayout => {
	const holes: Record<string, HoleRect> = {};
	for (const target of targets) {
		const hole = getHole(target);
		if (hole) holes[target.key] = hole;
	}

	return { holes, viewportWidth: window.innerWidth, viewportHeight: window.innerHeight };
};

const isSameHole = (a?: HoleRect, b?: HoleRect): boolean => {
	if (a === b) return true;
	if (!a || !b) return false;
	return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height && a.rx === b.rx;
};

const isSameLayout = (a: HintLayout, b: HintLayout): boolean => {
	if (a.viewportWidth !== b.viewportWidth || a.viewportHeight !== b.viewportHeight) return false;
	const keys = Object.keys(a.holes);
	if (keys.length !== Object.keys(b.holes).length) return false;

	return keys.every((key) => isSameHole(a.holes[key], b.holes[key]));
};

const getRoundedRectPath = ({ x, y, width, height, rx }: HoleRect): string => {
	const radius = Math.min(rx, width / 2, height / 2);
	const right = x + width;
	const bottom = y + height;

	return [
		`M ${x + radius} ${y}`,
		`H ${right - radius}`,
		`A ${radius} ${radius} 0 0 1 ${right} ${y + radius}`,
		`V ${bottom - radius}`,
		`A ${radius} ${radius} 0 0 1 ${right - radius} ${bottom}`,
		`H ${x + radius}`,
		`A ${radius} ${radius} 0 0 1 ${x} ${bottom - radius}`,
		`V ${y + radius}`,
		`A ${radius} ${radius} 0 0 1 ${x + radius} ${y}`,
		"Z",
	].join(" ");
};

const getScrimPath = (layout: HintLayout): string => {
	const holes = Object.values(layout.holes).map(getRoundedRectPath).join(" ");

	return [`M 0 0 H ${layout.viewportWidth} V ${layout.viewportHeight} H 0 Z`, holes].filter(Boolean).join(" ");
};

interface ObstacleRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface IndicationLine {
	x1: number;
	y1: number;
	x2: number;
	y2: number;
}

const HOLE_OBSTACLE_PADDING = 6;
const LINE_OBSTACLE_PADDING = 10;
const CANDIDATE_RADII = [16, 36, 60, 88, 120, 156, 196, 240, 288, 340, 400];
const CANDIDATE_ANGLES = Array.from({ length: 16 }, (_, index) => (index / 16) * Math.PI * 2);

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

const getPreferredCenter = (
	anchor: HoleRect,
	side: CalloutSide,
): { centerX: number; centerY: number } => {
	let centerX = anchor.x + anchor.width / 2;
	let centerY = anchor.y + anchor.height / 2;

	if (side === "top") centerY = anchor.y - BOX_MARGIN - BOX_HEIGHT / 2;
	if (side === "bottom") centerY = anchor.y + anchor.height + BOX_MARGIN + BOX_HEIGHT / 2;
	if (side === "left") centerX = anchor.x - BOX_MARGIN - BOX_WIDTH / 2;
	if (side === "right") centerX = anchor.x + anchor.width + BOX_MARGIN + BOX_WIDTH / 2;

	return { centerX, centerY };
};

const getBoxRect = (centerX: number, centerY: number, padding = 0): ObstacleRect => ({
	x: centerX - BOX_WIDTH / 2 - padding,
	y: centerY - BOX_HEIGHT / 2 - padding,
	width: BOX_WIDTH + padding * 2,
	height: BOX_HEIGHT + padding * 2,
});

const rectsOverlap = (a: ObstacleRect, b: ObstacleRect): boolean =>
	a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

const segmentHitsRect = ({ x1, y1, x2, y2 }: IndicationLine, rect: ObstacleRect): boolean => {
	let t0 = 0;
	let t1 = 1;
	const dx = x2 - x1;
	const dy = y2 - y1;
	const p = [-dx, dx, -dy, dy];
	const q = [x1 - rect.x, rect.x + rect.width - x1, y1 - rect.y, rect.y + rect.height - y1];

	for (let i = 0; i < 4; i++) {
		if (p[i] === 0) {
			if (q[i] < 0) return false;
		} else {
			const r = q[i] / p[i];
			if (p[i] < 0) {
				if (r > t1) return false;
				if (r > t0) t0 = r;
			} else {
				if (r < t0) return false;
				if (r < t1) t1 = r;
			}
		}
	}

	return true;
};

const getCandidates = (
	preferred: { centerX: number; centerY: number },
	viewportWidth: number,
	viewportHeight: number,
): Array<{ centerX: number; centerY: number }> => {
	const minX = BOX_WIDTH / 2 + EDGE;
	const maxX = viewportWidth - BOX_WIDTH / 2 - EDGE;
	const minY = BOX_HEIGHT / 2 + EDGE;
	const maxY = viewportHeight - BOX_HEIGHT / 2 - EDGE;
	const candidates: Array<{ centerX: number; centerY: number }> = [];

	const add = (centerX: number, centerY: number) => {
		candidates.push({ centerX: clamp(centerX, minX, maxX), centerY: clamp(centerY, minY, maxY) });
	};

	add(preferred.centerX, preferred.centerY);
	for (const radius of CANDIDATE_RADII) {
		for (const angle of CANDIDATE_ANGLES) {
			add(preferred.centerX + Math.cos(angle) * radius, preferred.centerY + Math.sin(angle) * radius);
		}
	}

	const columns = Math.max(1, Math.floor((viewportWidth - EDGE * 2) / (BOX_WIDTH + BOX_MARGIN)));
	const rows = Math.max(1, Math.floor((viewportHeight - EDGE * 2) / (BOX_HEIGHT + BOX_MARGIN)));
	const cellWidth = (viewportWidth - EDGE * 2) / columns;
	const cellHeight = (viewportHeight - EDGE * 2) / rows;

	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			add(EDGE + cellWidth * (column + 0.5), EDGE + cellHeight * (row + 0.5));
		}
	}

	return candidates;
};

const getConflictScore = (
	candidate: { centerX: number; centerY: number },
	placed: Box[],
	holeObstacles: ObstacleRect[],
	indicationLines: IndicationLine[],
): number => {
	const boxRect = getBoxRect(candidate.centerX, candidate.centerY, BOX_MARGIN);
	let score = 0;

	for (const other of placed) {
		if (rectsOverlap(boxRect, getBoxRect(other.centerX, other.centerY))) score += 1;
	}
	for (const hole of holeObstacles) {
		if (rectsOverlap(boxRect, hole)) score += 2;
	}
	const lineRect = getBoxRect(candidate.centerX, candidate.centerY, BOX_MARGIN + LINE_OBSTACLE_PADDING);
	for (const line of indicationLines) {
		if (segmentHitsRect(line, lineRect)) score += 2;
	}

	return score;
};

const placeBoxes = (
	items: Box[],
	holes: HoleRect[],
	indicationLines: IndicationLine[],
	viewportWidth: number,
	viewportHeight: number,
): Box[] => {
	const holeObstacles: ObstacleRect[] = holes.map((hole) => ({
		x: hole.x - HOLE_OBSTACLE_PADDING,
		y: hole.y - HOLE_OBSTACLE_PADDING,
		width: hole.width + HOLE_OBSTACLE_PADDING * 2,
		height: hole.height + HOLE_OBSTACLE_PADDING * 2,
	}));
	const placed: Box[] = [];

	for (const item of items) {
		const candidates = getCandidates(item, viewportWidth, viewportHeight);
		let best = candidates[0];
		let bestScore = Number.POSITIVE_INFINITY;

		for (const candidate of candidates) {
			const score = getConflictScore(candidate, placed, holeObstacles, indicationLines);
			if (score === 0) {
				best = candidate;
				bestScore = 0;
				break;
			}
			if (score < bestScore) {
				best = candidate;
				bestScore = score;
			}
		}

		placed.push({ ...item, centerX: best.centerX, centerY: best.centerY });
	}

	return placed;
};

export const CableHintOverlay: FC<CableHintOverlayProps> = ({
	visible,
	mode,
	onDismiss,
	message,
	callouts,
	cornerTitle,
	cornerBody,
	cornerColor,
	label,
}) => {
	const targets = mode === "guide" ? GUIDE_TARGETS : ONBOARDING_TARGETS;
	const lines = mode === "guide" ? GUIDE_LINES : ONBOARDING_LINES;
	const [layout, setLayout] = useState<HintLayout>(() => getLayout(targets));
	const layoutRef = useRef(layout);
	const [rendered, setRendered] = useState(visible);
	const [active, setActive] = useState(false);

	const updateLayout = useCallback(() => {
		const next = getLayout(targets);
		if (isSameLayout(layoutRef.current, next)) return;
		layoutRef.current = next;
		setLayout(next);
	}, [targets]);

	useEffect(() => {
		if (visible) {
			setRendered(true);
			const frame = window.requestAnimationFrame(() => setActive(true));
			return () => window.cancelAnimationFrame(frame);
		}

		setActive(false);
		const timer = window.setTimeout(() => setRendered(false), FADE_DURATION_MS);
		return () => window.clearTimeout(timer);
	}, [visible]);

	useEffect(() => {
		if (!rendered) return;

		let frame = 0;
		const tick = () => {
			updateLayout();
			frame = window.requestAnimationFrame(tick);
		};

		frame = window.requestAnimationFrame(tick);
		window.addEventListener("resize", updateLayout);

		return () => {
			window.cancelAnimationFrame(frame);
			window.removeEventListener("resize", updateLayout);
		};
	}, [rendered, updateLayout]);

	const boxes = useMemo(() => {
		if (mode !== "guide") return [];

		const items: Box[] = [{
			key: "cables",
			centerX: CORNER_LEFT + BOX_WIDTH / 2,
			centerY: layout.viewportHeight - CORNER_BOTTOM - BOX_HEIGHT / 2,
			width: BOX_WIDTH,
			height: BOX_HEIGHT,
			color: cornerColor,
			title: cornerTitle,
			body: cornerBody,
		}];

		for (const callout of callouts) {
			const anchor = callout.targets.map((key) => layout.holes[key]).find(Boolean);
			if (!anchor) continue;

			const { centerX, centerY } = getPreferredCenter(anchor, callout.side);
			items.push({
				key: callout.key,
				centerX,
				centerY,
				width: BOX_WIDTH,
				height: BOX_HEIGHT,
				color: callout.color,
				title: callout.title,
				body: callout.body,
			});
		}

		const indicationLines: IndicationLine[] = lines.flatMap((line) => {
			const from = layout.holes[line.from];
			const to = layout.holes[line.to];
			if (!from || !to) return [];

			return [{
				x1: from.x + from.width / 2,
				y1: from.y + from.height / 2,
				x2: to.x + to.width / 2,
				y2: to.y + to.height / 2,
			}];
		});

		return placeBoxes(items, Object.values(layout.holes), indicationLines, layout.viewportWidth, layout.viewportHeight);
	}, [callouts, cornerBody, cornerColor, cornerTitle, layout, lines, mode]);

	if (!rendered) return null;

	const holes = Object.values(layout.holes);

	return createPortal(
		<div
			className={styles["cable-hint"]}
			data-active={active ? "true" : undefined}
			role="dialog"
			aria-label={mode === "guide" ? label : message}
		>
			<svg className={styles["cable-hint__svg"]} aria-hidden="true">
				<path className={styles["cable-hint__scrim"]} d={getScrimPath(layout)} fillRule="evenodd" onPointerDown={onDismiss} />
				{holes.map((hole, index) => (
					<rect
						key={index}
						x={hole.x}
						y={hole.y}
						width={hole.width}
						height={hole.height}
						rx={hole.rx}
						stroke={hole.color}
						className={styles["cable-hint__focus"]}
					/>
				))}
			</svg>

			<svg className={styles["cable-hint__line"]} aria-hidden="true">
				{lines.map((line, index) => {
					const from = layout.holes[line.from];
					const to = layout.holes[line.to];
					if (!from || !to) return null;

					return (
						<line
							key={index}
							x1={from.x + from.width / 2}
							y1={from.y + from.height / 2}
							x2={to.x + to.width / 2}
							y2={to.y + to.height / 2}
							stroke={from.color}
						/>
					);
				})}
			</svg>

			{mode === "guide" ? (
				boxes.map((box) => (
					<div
						key={box.key}
						className={styles["cable-hint__callout"]}
						style={
							{
								left: box.centerX,
								top: box.centerY,
								"--hint-color": box.color,
							} as CSSProperties
						}
					>
						<p className={styles["cable-hint__callout-title"]}>{box.title}</p>
						<p className={styles["cable-hint__callout-body"]}>{box.body}</p>
					</div>
				))
			) : (
				<div className={styles["cable-hint__message"]}>
					<p>{message}</p>
				</div>
			)}
		</div>,
		document.body,
	);
};
