import { useEffect, type FC } from "react";
import clsx from "clsx";
import { Info } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ReactFlow, ViewportPortal } from "@xyflow/react";
import { CableHintOverlay, type HintCallout } from "@shared/CableHintOverlay";
import { LoadingScreen } from "@shared/LoadingScreen";
import { edgeTypes, nodeTypes } from "@shared/nodes";
import { CASE_CHEEK_SIZE, CASE_RAIL_SIZE, frameStyle } from "./home.constants";
import styles from "./home.page.module.scss";
import type { HomePageProps } from "./home.page.props";
import { useHomeRack } from "./useHomeRack";

export const HomePage: FC<HomePageProps> = () => {
	const { t } = useTranslation();
	const rack = useHomeRack();
	const { cableHintMode, cableHintVisible, hideCableHint, toggleCableHintGuide } = rack;
	const isGuideOpen = cableHintMode === "guide";

	useEffect(() => {
		if (!cableHintVisible) return;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") hideCableHint();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [cableHintVisible, hideCableHint]);

	const guideCallouts: HintCallout[] = [
		{
			key: "filter",
			targets: ["filterSource", "filterTarget"],
			title: t("info.filter.title"),
			body: t("info.filter.body"),
			side: "right",
			color: "var(--cable-yellow)",
		},
		{
			key: "theme",
			targets: ["themeSource", "themeTarget"],
			title: t("info.theme.title"),
			body: t("info.theme.body"),
			side: "bottom",
			color: "var(--cable-orange)",
		},
		{
			key: "language",
			targets: ["languageSource", "languageTarget"],
			title: t("info.language.title"),
			body: t("info.language.body"),
			side: "bottom",
			color: "var(--cable-green)",
		},
		{
			key: "effects",
			targets: ["fxTarget", "fxSource", "projectSource", "displayTarget"],
			title: t("info.effects.title"),
			body: t("info.effects.body"),
			side: "bottom",
			color: "var(--cable-purple)",
		},
		{
			key: "rotary",
			targets: ["rotary"],
			title: t("info.rotary.title"),
			body: t("info.rotary.body"),
			side: "bottom",
			color: "var(--cable-blue)",
		},
	];

	return (
		<main className={clsx(styles["home-page"], rack.isZoomedIn && styles["home-page--zoomed"])} style={frameStyle}>
			<svg className={styles["home-page__filters"]} aria-hidden="true" focusable="false">
				<defs>
					<filter id="portfolio-rgb-split" colorInterpolationFilters="sRGB" x="-10%" y="-10%" width="120%" height="120%">
						<feOffset in="SourceGraphic" dx="3" dy="0" result="redShift" />
						<feColorMatrix
							in="redShift"
							type="matrix"
							values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
							result="red"
						/>
						<feOffset in="SourceGraphic" dx="-3" dy="0" result="cyanShift" />
						<feColorMatrix
							in="cyanShift"
							type="matrix"
							values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0"
							result="cyan"
						/>
						<feBlend in="red" in2="cyan" mode="screen" />
					</filter>

					<filter id="portfolio-pixelate" colorInterpolationFilters="sRGB">
						<feFlood x="4" y="4" width="2" height="2" floodColor="white" result="sample" />
						<feComposite in="sample" in2="sample" x="0" y="0" width="10" height="10" operator="over" result="cell" />
						<feTile in="cell" result="tiles" />
						<feComposite in="SourceGraphic" in2="tiles" operator="in" result="sampled" />
						<feMorphology in="sampled" operator="dilate" radius="4" />
					</filter>
				</defs>
			</svg>

			<div className={styles["home-page__measure"]} ref={rack.measureRef} aria-hidden="true" />

			<div className={styles["home-page__canvas"]} ref={rack.flowWrapRef}>
				<ReactFlow
					className={styles["home-page__flow"]}
					nodes={rack.renderNodes}
					edges={rack.renderEdges}
					onNodesChange={rack.handleNodesChange}
					onEdgesChange={rack.onEdgesChange}
					onConnect={rack.onConnect}
					onConnectStart={rack.hideCableHint}
					onEdgeDoubleClick={rack.onEdgeDoubleClick}
					onBeforeDelete={rack.onBeforeDelete}
					onInit={rack.handleInit}
					onMoveStart={rack.handleMoveStart}
					onMoveEnd={rack.handleMoveEnd}
					isValidConnection={rack.isValidConnection}
					nodeTypes={nodeTypes}
					edgeTypes={edgeTypes}
					nodesDraggable={false}
					nodesConnectable
					deleteKeyCode={null}
					panOnDrag={rack.isZoomedIn}
					autoPanOnConnect={false}
					autoPanOnNodeDrag={false}
					panOnScroll={false}
					zoomOnScroll
					zoomOnPinch
					zoomOnDoubleClick={false}
					preventScrolling
					defaultViewport={{ x: CASE_CHEEK_SIZE, y: CASE_RAIL_SIZE, zoom: 1 }}
					minZoom={rack.zoomFloor}
					maxZoom={3}
					translateExtent={rack.translateExtent}
				>
					<ViewportPortal>
						<div
							className={styles["rack-backdrop"]}
							style={{
								left: rack.frameRect?.x ?? -4000,
								top: rack.frameRect?.y ?? -4000,
								width: rack.frameRect?.width ?? 8000,
								height: rack.frameRect?.height ?? 8000,
							}}
							aria-hidden="true"
						/>
						{rack.blankPanels.map((panel) => (
							<div
								key={panel.id}
								className={styles["blank-panel"]}
								style={{ left: panel.x, top: panel.y, width: panel.width, height: panel.height }}
								aria-hidden="true"
							/>
						))}
					</ViewportPortal>

					<div className={styles["home-page__frame"]} aria-hidden="true">
						<div className={clsx(styles["home-page__cheek"], styles["home-page__cheek--left"])} />
						<div className={clsx(styles["home-page__cheek"], styles["home-page__cheek--right"])} />
					</div>
				</ReactFlow>
			</div>

			{rack.loaderVisible && <LoadingScreen />}
			<button
				type="button"
				className={clsx(styles["home-page__hint-button"], isGuideOpen && styles["home-page__hint-button--active"])}
				aria-label={isGuideOpen ? t("info.hide") : t("info.show")}
				aria-pressed={isGuideOpen}
				onClick={toggleCableHintGuide}
				onContextMenu={(event) => event.preventDefault()}
			>
				<Info size={14} aria-hidden="true" />
			</button>
			<CableHintOverlay
				visible={cableHintVisible}
				mode={cableHintMode ?? "onboarding"}
				onDismiss={hideCableHint}
				message={t("cableHint.message")}
				callouts={guideCallouts}
				cornerTitle={t("info.cables.title")}
				cornerBody={t("info.cables.body")}
				cornerColor="var(--cable-red)"
				label={t("info.show")}
			/>
		</main>
	);
};
