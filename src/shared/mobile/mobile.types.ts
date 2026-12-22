import type { ThemeName } from "@context/Theme";
import type { Language } from "@/i18n/localize";
import type { Project, ProjectCategory, ProjectMedia } from "@shared/data/projects";

export type DisplayView = "media" | "info" | "about";
export type MediaState = "loading" | "ready" | "error";
export type CategoryFilter = "all" | ProjectCategory;

export interface DisplayPanelProps {
	view: DisplayView;
	renderedView: DisplayView;
	onViewChange: (view: DisplayView) => void;
	project?: Project;
	renderedMedia?: ProjectMedia;
	youtubeEmbedUrl: string | null;
	youtubePosterUrl: string | null;
	youtubeUnavailable: boolean;
	mediaState: MediaState;
	hasMediaError: boolean;
	displayFading: boolean;
	mediaFading: boolean;
	language: Language;
	onMediaLoad: () => void;
	onMediaError: () => void;
	onExpandMedia: () => void;
}

export interface SystemPanelProps {
	language: Language;
	onLanguageChange: (language: Language) => void;
	theme: ThemeName;
	onThemeChange: (theme: ThemeName) => void;
	activeCategory: CategoryFilter;
	categoryLabel: string;
	categoryCount: number;
	onStepCategory: (delta: number) => void;
}

export interface CartridgeBayProps {
	projects: Project[];
	selectedProjectId: string;
	selectedIndex: number;
	language: Language;
	swipeLabel: string;
	onSelectProject: (projectId: string) => void;
}

export interface BayVectorsProps {
	swipeLabel: string;
}

export interface CartridgeProps {
	project: Project;
	active: boolean;
	language: Language;
	onClick: () => void;
}

export interface DeckControlsProps {
	canStepMedia: boolean;
	liveUrl?: string;
	pressedKey: string | null;
	onMediaPrev: () => void;
	onMediaNext: () => void;
	onLive: () => void;
}
