export const blocks = [
  {
    name: "discover",
    title: "Discover",
    description: "Browse films and save a watchlist",
  },
  {
    name: "inbox",
    title: "Inbox",
    description: "Filter messages and swipe to archive",
  },
  {
    name: "booking",
    title: "Booking",
    description: "Reserve a table with native pickers",
  },
  {
    name: "settings",
    title: "Settings",
    description: "Manage notifications and appearance",
  },
  {
    name: "sign-in",
    title: "Sign in",
    description: "Verify an email with a one-time code",
  },
  {
    name: "onboarding",
    title: "Onboarding",
    description: "Create a profile and choose a plan",
  },
] as const;

export const componentGroups = {
  Actions: [
    "button",
    "floating-action-button",
    "media-scrubber",
    "menu",
    "swipeable",
  ],
  Forms: [
    "action-input",
    "checkbox",
    "choicebox",
    "form",
    "label",
    "native-date-select",
    "native-select",
    "otp-input",
    "password-input",
    "radio",
    "rating",
    "search-input",
    "segmented-control",
    "select",
    "slider",
    "switch",
    "text-input",
    "textarea-input",
  ],
  Layout: ["accordion", "card", "carousel", "inline-list", "separator"],
  Display: ["avatar", "badge", "chart", "chip", "heading", "stat"],
  Feedback: [
    "alert",
    "bottom-sheet",
    "empty",
    "popover",
    "progress",
    "scrim",
    "skeleton",
    "stepper",
    "toast",
  ],
} as const;

export const componentTitle = (name: string) =>
  name
    .split("-")
    .map((word) =>
      word === "otp" ? "OTP" : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");

export function filterComponents<T extends string>(
  groups: Record<string, readonly T[]>,
  query: string
) {
  const term = query.toLowerCase().replaceAll("-", " ").trim();
  return Object.entries(groups)
    .map(([group, names]) => ({
      group,
      names: names.filter(
        (name) =>
          componentTitle(name).toLowerCase().includes(term) ||
          group.toLowerCase().includes(term)
      ),
    }))
    .filter(({ names }) => names.length > 0);
}
