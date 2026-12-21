export const componentGroups = {
  Actions: ["button"],
  Forms: [
    "action-input",
    "checkbox",
    "choicebox",
    "form",
    "label",
    "otp-input",
    "password-input",
    "radio",
    "search-input",
    "segmented-control",
    "slider",
    "switch",
    "text-input",
    "textarea-input",
  ],
  Layout: ["accordion", "card", "inline-list", "separator"],
  Display: ["avatar", "badge", "chip", "heading"],
  Feedback: ["alert", "empty", "progress", "skeleton"],
} as const;

export type ComponentGroupName = keyof typeof componentGroups;
export type ComponentName =
  (typeof componentGroups)[ComponentGroupName][number];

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
  const term = query.toLowerCase().trim().replaceAll("-", " ");

  return Object.entries(groups)
    .map(([group, names]) => ({
      group,
      names: term
        ? names.filter((name) =>
            componentTitle(name).toLowerCase().includes(term)
          )
        : [...names],
    }))
    .filter(({ names }) => names.length > 0);
}
