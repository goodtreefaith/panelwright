export type Category =
  | "ai"
  | "analytics"
  | "charts"
  | "controls"
  | "notifications"
  | "social";

export interface ComponentMeta {
  slug: string;
  title: string;
  category: Category;
  description: string;
  tags: string[];
}

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  {
    id: "ai",
    label: "AI & Developer",
    blurb: "Chat, agent runs, model costs, logs, deploys and the tools around an API.",
  },
  {
    id: "analytics",
    label: "Analytics",
    blurb: "Product and revenue metrics: signups, churn, cohorts, campaigns and traffic.",
  },
  {
    id: "charts",
    label: "Charts & Progress",
    blurb: "Chart types and progress displays, each drawn in plain SVG.",
  },
  {
    id: "controls",
    label: "Interactive Controls",
    blurb: "Inputs you can drag, turn, pick and type into, from sliders to editors.",
  },
  {
    id: "notifications",
    label: "Notifications & States",
    blurb: "Alerts, toasts, confirmations, loading and empty screens.",
  },
  {
    id: "social",
    label: "Social & Activity",
    blurb: "People and activity: profiles, feeds, presence, streaks and rankings.",
  },
];

export const CATEGORY_TONE: Record<Category, string> = {
  ai: "#0a6c86",
  analytics: "#2f63c4",
  charts: "#1b7f4c",
  controls: "#c2611f",
  notifications: "#b8322a",
  social: "#7c8f2a",
};

export const categoryLabel = (id: Category) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? id;
