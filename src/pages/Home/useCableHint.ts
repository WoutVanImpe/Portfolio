import { useCallback, useEffect, useRef, useState } from "react";

const CABLE_HINT_DURATION_MS = 5000;

export type CableHintMode = "onboarding" | "guide" | null;

export const useCableHint = (loaderVisible: boolean) => {
	const [mode, setMode] = useState<CableHintMode>(null);
	const shownRef = useRef(false);
	const timerRef = useRef<number | null>(null);

	const clearTimer = useCallback(() => {
		if (timerRef.current === null) return;
		window.clearTimeout(timerRef.current);
		timerRef.current = null;
	}, []);

	const hide = useCallback(() => {
		clearTimer();
		setMode(null);
	}, [clearTimer]);

	const toggleGuide = useCallback(() => {
		clearTimer();
		setMode((current) => (current === "guide" ? null : "guide"));
	}, [clearTimer]);

	useEffect(() => {
		if (loaderVisible || shownRef.current) return;

		shownRef.current = true;
		setMode("onboarding");
		timerRef.current = window.setTimeout(() => {
			setMode((current) => (current === "onboarding" ? null : current));
			timerRef.current = null;
		}, CABLE_HINT_DURATION_MS);

		return clearTimer;
	}, [clearTimer, loaderVisible]);

	return {
		cableHintMode: mode,
		cableHintVisible: mode !== null,
		hideCableHint: hide,
		toggleCableHintGuide: toggleGuide,
	};
};
