import { HomePage } from "@home";
import { MobileHandheldDeck } from "@home/mobile/MobileHandheldDeck";
import { useCompactViewport } from "@shared/useCompactViewport";

export const App = () => {
	const isCompactViewport = useCompactViewport();

	return isCompactViewport ? <MobileHandheldDeck /> : <HomePage />;
};
