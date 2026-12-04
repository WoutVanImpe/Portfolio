import { useCallback, useEffect, useRef, useState, type FC } from "react";
import { createPortal } from "react-dom";
import styles from "./cableHintOverlay.module.scss";

interface CableHintOverlayProps {
	visible: boolean;
	onDismiss: () => void;
	sourceHandleId: string;
	targetHandleId: string;
	message: string;
}

interface HoleRect {
	x: number;
	y: number;
	width: number;
	height: number;
	rx: number;
}

interface HintLayout {
	source?: HoleRect;
	target?: HoleRect;
	viewportWidth: number;
	viewportHeight: number;
}

const HOLE_PADDING = 12;
const HOLE_RADIUS = 10;
const FADE_DURATION_MS = 400;

const getHole = (handleId: string): HoleRect | undefined => {
	const handle = document.querySelector<HTMLElement>(`[data-handleid="${handleId}"]`);
	if (!handle) return undefined;

	const rect = handle.getBoundingClientRect();
	if (!rect.width || !rect.height) return undefined;

	return {
		x: rect.left - HOLE_PADDING,
		y: rect.top - HOLE_PADDING,
		width: rect.width + HOLE_PADDING * 2,
		height: rect.height + HOLE_PADDING * 2,
		rx: HOLE_RADIUS,
	};
};

const getLayout = (sourceHandleId: string, targetHandleId: string): HintLayout => ({
	source: getHole(sourceHandleId),
	target: getHole(targetHandleId),
	viewportWidth: window.innerWidth,
	viewportHeight: window.innerHeight,
});

const isSameHole = (a?: HoleRect, b?: HoleRect): boolean => {
	if (a === b) return true;
	if (!a || !b) return false;
	return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height && a.rx === b.rx;
};

const isSameLayout = (a: HintLayout, b: HintLayout): boolean =>
	a.viewportWidth === b.viewportWidth &&
	a.viewportHeight === b.viewportHeight &&
	isSameHole(a.source, b.source) &&
	isSameHole(a.target, b.target);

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
	const holes = [layout.source, layout.target]
		.filter((hole): hole is HoleRect => Boolean(hole))
		.map(getRoundedRectPath)
		.join(" ");

	return [`M 0 0 H ${layout.viewportWidth} V ${layout.viewportHeight} H 0 Z`, holes].filter(Boolean).join(" ");
};

export const CableHintOverlay: FC<CableHintOverlayProps> = ({ visible, onDismiss, sourceHandleId, targetHandleId, message }) => {
	const [layout, setLayout] = useState<HintLayout>(() => getLayout(sourceHandleId, targetHandleId));
	const layoutRef = useRef(layout);
	const [rendered, setRendered] = useState(visible);
	const [active, setActive] = useState(false);

	const updateLayout = useCallback(() => {
		const next = getLayout(sourceHandleId, targetHandleId);
		if (isSameLayout(layoutRef.current, next)) return;
		layoutRef.current = next;
		setLayout(next);
	}, [sourceHandleId, targetHandleId]);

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

	if (!rendered) return null;

	const holes = [layout.source, layout.target].filter((hole): hole is HoleRect => Boolean(hole));

	return createPortal(
		<div
			className={styles["cable-hint"]}
			data-active={active ? "true" : undefined}
			role="dialog"
			aria-label={message}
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
						className={styles["cable-hint__focus"]}
					/>
				))}
			</svg>

			{layout.source && layout.target && (
				<svg className={styles["cable-hint__line"]} aria-hidden="true">
					<line
						x1={layout.source.x + layout.source.width / 2}
						y1={layout.source.y + layout.source.height / 2}
						x2={layout.target.x + layout.target.width / 2}
						y2={layout.target.y + layout.target.height / 2}
					/>
				</svg>
			)}

			<div className={styles["cable-hint__message"]}>
				<p>{message}</p>
			</div>
		</div>,
		document.body,
	);
};
