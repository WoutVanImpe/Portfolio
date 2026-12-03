import { useCallback, useEffect, useRef, useState } from "react";

const CABLE_HINT_DURATION_MS = 5000;

export const useCableHint = (loaderVisible: boolean) => {
	const [visible, setVisible] = useState(false);
	const shownRef = useRef(false);
	const timerRef = useRef<number | null>(null);

	const clearTimer = useCallback(() => {
		if (timerRef.current === null) return;
		window.clearTimeout(timerRef.current);
		timerRef.current = null;
	}, []);

	const hide = useCallback(() => {
		clearTimer();
		setVisible(false);
	}, [clearTimer]);

	const show = useCallback(() => {
		clearTimer();
		setVisible(true);
	}, [clearTimer]);

	useEffect(() => {
		if (loaderVisible || shownRef.current) return;

		shownRef.current = true;
		setVisible(true);
		timerRef.current = window.setTimeout(() => {
			setVisible(false);
			timerRef.current = null;
		}, CABLE_HINT_DURATION_MS);

		return clearTimer;
	}, [clearTimer, loaderVisible]);

	return { cableHintVisible: visible, showCableHint: show, hideCableHint: hide };
};