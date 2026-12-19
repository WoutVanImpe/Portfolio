import styles from "./deckHeader.module.scss";

export const DeckHeader = () => (
	<header className={styles["deck-header"]}>
		<p className={styles["deck-header__brand"]}>HANDHELD DECK // WOUT VAN IMPE</p>
	</header>
);
