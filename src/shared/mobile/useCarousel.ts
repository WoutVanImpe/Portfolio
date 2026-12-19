import { useCallback, useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { Project } from "@shared/data/projects";

interface UseCarouselOptions {
	projects: Project[];
	selectedProjectId: string;
	selectedIndex: number;
	onSelectProject: (projectId: string) => void;
}

interface CarouselController {
	trackRef: RefObject<HTMLDivElement | null>;
	handleScroll: () => void;
	handlePointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void;
	handlePointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void;
	handlePointerUp: (event: ReactPointerEvent<HTMLDivElement>) => void;
	handlePointerCancel: (event: ReactPointerEvent<HTMLDivElement>) => void;
	shouldSuppressClick: () => boolean;
}

interface DragState {
	active: boolean;
	pointerId: number;
	startX: number;
	startScrollLeft: number;
	moved: boolean;
}

const getCenteredCardIndex = (track: HTMLDivElement) => {
	const cards = Array.from(track.children) as HTMLElement[];
	const trackCenter = track.scrollLeft + track.clientWidth / 2;
	let closestIndex = 0;
	let closestDistance = Number.POSITIVE_INFINITY;

	cards.forEach((card, index) => {
		const center = card.offsetLeft + card.clientWidth / 2;
		const distance = Math.abs(center - trackCenter);
		if (distance < closestDistance) {
			closestDistance = distance;
			closestIndex = index;
		}
	});

	return { cards, closestIndex };
};

export const useCarousel = ({ projects, selectedProjectId, selectedIndex, onSelectProject }: UseCarouselOptions): CarouselController => {
	const trackRef = useRef<HTMLDivElement | null>(null);
	const isAdjustingLoopRef = useRef(false);
	const scrollEndTimerRef = useRef<number | null>(null);
	const dragRef = useRef<DragState | null>(null);
	const suppressClickRef = useRef(false);
	const previousProjectsKeyRef = useRef<string | null>(null);
	const projectsKey = projects.map((project) => project.id).join("|");

	useEffect(() => {
		const track = trackRef.current;
		if (!track || isAdjustingLoopRef.current) return;
		const structureChanged = previousProjectsKeyRef.current !== projectsKey;
		previousProjectsKeyRef.current = projectsKey;
		const total = projects.length;

		if (total <= 1) {
			const card = track.children.item(selectedIndex) as HTMLElement | null;
			card?.scrollIntoView({ behavior: structureChanged ? "auto" : "smooth", inline: "center", block: "nearest" });
			return;
		}

		if (structureChanged) {
			const card = track.children.item(total + selectedIndex) as HTMLElement | null;
			if (!card) return;
			const targetScrollLeft = card.offsetLeft + card.clientWidth / 2 - track.clientWidth / 2;
			isAdjustingLoopRef.current = true;
			track.scrollLeft = targetScrollLeft;
			window.requestAnimationFrame(() => {
				isAdjustingLoopRef.current = false;
			});
			return;
		}

		const { closestIndex } = getCenteredCardIndex(track);
		const currentCopy = Math.floor(closestIndex / total);
		const candidateIndexes = [currentCopy - 1, currentCopy, currentCopy + 1]
			.map((copy) => copy * total + selectedIndex)
			.filter((index) => index >= 0 && index < track.children.length);

		let targetIndex = selectedIndex + total;
		let bestDistance = Number.POSITIVE_INFINITY;
		const trackCenter = track.scrollLeft + track.clientWidth / 2;
		candidateIndexes.forEach((index) => {
			const card = track.children.item(index) as HTMLElement | null;
			if (!card) return;
			const distance = Math.abs(card.offsetLeft + card.clientWidth / 2 - trackCenter);
			if (distance < bestDistance) {
				bestDistance = distance;
				targetIndex = index;
			}
		});

		const card = track.children.item(targetIndex) as HTMLElement | null;
		if (!card) return;
		const cardCenter = card.offsetLeft + card.clientWidth / 2;
		if (Math.abs(cardCenter - trackCenter) < 8) return;
		card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
	}, [selectedProjectId, projects.length, selectedIndex, projectsKey]);

	useEffect(
		() => () => {
			if (scrollEndTimerRef.current !== null) window.clearTimeout(scrollEndTimerRef.current);
		},
		[],
	);

	const recenterLoopIfNeeded = useCallback(() => {
		const track = trackRef.current;
		if (!track || projects.length <= 1 || isAdjustingLoopRef.current) return;
		const total = projects.length;
		const { cards, closestIndex } = getCenteredCardIndex(track);
		let targetIndex = closestIndex;
		if (closestIndex < total) targetIndex = closestIndex + total;
		if (closestIndex >= total * 2) targetIndex = closestIndex - total;

		if (targetIndex !== closestIndex) {
			const target = cards[targetIndex];
			const source = cards[closestIndex];
			if (target && source) {
				isAdjustingLoopRef.current = true;
				track.scrollLeft += target.offsetLeft - source.offsetLeft;
				window.requestAnimationFrame(() => {
					isAdjustingLoopRef.current = false;
				});
			}
		}
	}, [projects.length]);

	const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
		if (event.pointerType !== "mouse" || event.button !== 0) return;
		const track = trackRef.current;
		if (!track) return;
		dragRef.current = {
			active: true,
			pointerId: event.pointerId,
			startX: event.clientX,
			startScrollLeft: track.scrollLeft,
			moved: false,
		};
		suppressClickRef.current = false;
	}, []);

	const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLDivElement>) => {
		const drag = dragRef.current;
		const track = trackRef.current;
		if (!drag?.active || !track || event.pointerId !== drag.pointerId) return;
		const deltaX = event.clientX - drag.startX;

		if (Math.abs(deltaX) > 6) {
			if (!drag.moved) {
				track.style.scrollSnapType = "none";
				track.style.scrollBehavior = "auto";
			}
			drag.moved = true;
			suppressClickRef.current = true;
			track.setPointerCapture(event.pointerId);
		}

		if (drag.moved) {
			track.scrollLeft = drag.startScrollLeft - deltaX;
			event.preventDefault();
		}
	}, []);

	const finishDrag = useCallback(
		(event: ReactPointerEvent<HTMLDivElement>) => {
			const drag = dragRef.current;
			const track = trackRef.current;
			if (!drag?.active || !track || event.pointerId !== drag.pointerId) return;
			if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
			dragRef.current = null;

			if (drag.moved) {
				track.style.scrollSnapType = "";
				track.style.scrollBehavior = "";
				recenterLoopIfNeeded();
			}

			window.setTimeout(() => {
				suppressClickRef.current = false;
			}, 0);
		},
		[recenterLoopIfNeeded],
	);

	const handleScroll = useCallback(() => {
		const track = trackRef.current;
		if (!track || projects.length <= 1) return;
		if (scrollEndTimerRef.current !== null) window.clearTimeout(scrollEndTimerRef.current);

		scrollEndTimerRef.current = window.setTimeout(() => {
			const currentTrack = trackRef.current;
			if (!currentTrack || isAdjustingLoopRef.current) return;
			const total = projects.length;
			const { cards, closestIndex } = getCenteredCardIndex(currentTrack);

			let targetIndex = closestIndex;
			if (closestIndex < total) targetIndex = closestIndex + total;
			if (closestIndex >= total * 2) targetIndex = closestIndex - total;

			if (targetIndex !== closestIndex) {
				const target = cards[targetIndex];
				const source = cards[closestIndex];
				if (target && source) {
					isAdjustingLoopRef.current = true;
					currentTrack.scrollLeft += target.offsetLeft - source.offsetLeft;
					window.requestAnimationFrame(() => {
						isAdjustingLoopRef.current = false;
					});
				}
			}

			const realIndex = ((targetIndex % total) + total) % total;
			const project = projects[realIndex];
			if (project && project.id !== selectedProjectId) {
				onSelectProject(project.id);
			}
		}, 120);
	}, [projects, selectedProjectId, onSelectProject]);

	const shouldSuppressClick = useCallback(() => suppressClickRef.current, []);

	return {
		trackRef,
		handleScroll,
		handlePointerDown,
		handlePointerMove,
		handlePointerUp: finishDrag,
		handlePointerCancel: finishDrag,
		shouldSuppressClick,
	};
};
