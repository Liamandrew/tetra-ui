import type { ComponentName } from "@/catalog";
import { AlertPreview } from "./alert";
import { AvatarPreview } from "./avatar";
import { BadgePreview } from "./badge";
import { ButtonPreview } from "./button";
import { CardPreview } from "./card";
import { ChipPreview } from "./chip";
import { EmptyPreview } from "./empty";
import { HeadingPreview } from "./heading";
import { InlineListPreview } from "./inline-list";
import { LabelPreview } from "./label";
import { SearchInputPreview } from "./search-input";
import { SeparatorPreview } from "./separator";
import { SwitchPreview } from "./switch";
import { TextInputPreview } from "./text-input";

export const componentPreviews: Record<ComponentName, React.ComponentType> = {
  alert: AlertPreview,
  avatar: AvatarPreview,
  badge: BadgePreview,
  button: ButtonPreview,
  card: CardPreview,
  chip: ChipPreview,
  empty: EmptyPreview,
  heading: HeadingPreview,
  "inline-list": InlineListPreview,
  label: LabelPreview,
  "search-input": SearchInputPreview,
  separator: SeparatorPreview,
  switch: SwitchPreview,
  "text-input": TextInputPreview,
};
