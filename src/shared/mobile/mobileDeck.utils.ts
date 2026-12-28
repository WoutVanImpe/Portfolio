import { projects } from "@shared/data/projects";
import type { CategoryFilter } from "./mobile.types";

export const FILTER_ORDER: CategoryFilter[] = ["all", "web", "motion", "liveVisuals", "design", "social", "mobile"];

export const DEFAULT_PROJECT_ID = "sproutspot";

export const getProjectCode = (projectId: string): string => {
	const index = projects.findIndex((project) => project.id === projectId);
	return `PRJ-${String((index >= 0 ? index : 0) + 1).padStart(2, "0")}`;
};
