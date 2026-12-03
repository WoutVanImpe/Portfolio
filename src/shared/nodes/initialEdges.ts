import { getRandomCableColor, type PortfolioEdge } from "./node.types";

const firstProjectId = "sproutspot";
const projectSourceHandle = `${firstProjectId}-0-source`;

export const initialEdges: PortfolioEdge[] = [
	{
		id: "onboarding-project-media",
		source: firstProjectId,
		sourceHandle: projectSourceHandle,
		target: "display-1",
		targetHandle: "display-1-media-target",
		data: { kind: "flow", color: getRandomCableColor() },
	},
	{
		id: "onboarding-media-link",
		source: "display-1",
		sourceHandle: "display-1-source-1-source",
		target: "link-7",
		targetHandle: "link-7-target",
		data: { kind: "flow", color: getRandomCableColor() },
	},
	{
		id: "onboarding-media-switch",
		source: "display-1",
		sourceHandle: "display-1-source-2-source",
		target: "switch-8",
		targetHandle: "switch-8-target",
		data: { kind: "flow", color: getRandomCableColor() },
	},
];
