export type Category =
  | "ai"
  | "analytics"
  | "charts"
  | "controls"
  | "notifications"
  | "social";

export type Tier = "free" | "pro";

export interface ComponentMeta {
  slug: string;
  title: string;
  category: Category;
  tier: Tier;
  description: string;
  tags: string[];
}

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  {
    id: "ai",
    label: "AI & Developer",
    blurb: "Token usage, streaming logs, terminals, agents, deploys.",
  },
  {
    id: "analytics",
    label: "Analytics",
    blurb: "Revenue, funnels, retention, funnels and live traffic.",
  },
  {
    id: "charts",
    label: "Charts & Progress",
    blurb: "Gauges, meters, rings, plots and every chart shape.",
  },
  {
    id: "controls",
    label: "Interactive Controls",
    blurb: "Sliders, dials, pickers, editors, toggles.",
  },
  {
    id: "notifications",
    label: "Notifications & States",
    blurb: "Toasts, banners, empty states, loaders, confirmations.",
  },
  {
    id: "social",
    label: "Social & Activity",
    blurb: "Leaderboards, presence, feeds, profiles, reactions.",
  },
];

export const CATEGORY_TONE: Record<Category, string> = {
  ai: "#8b5cff",
  analytics: "#2f80ed",
  charts: "#1f9d55",
  controls: "#d9822b",
  notifications: "#c0453a",
  social: "#0f9aa8",
};

export const categoryLabel = (id: Category) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? id;
