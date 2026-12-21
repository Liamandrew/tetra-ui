import type { ComponentName } from "@/catalog";
import { AccordionPreview } from "./accordion";
import { ActionInputPreview } from "./action-input";
import { AlertPreview } from "./alert";
import { AvatarPreview } from "./avatar";
import { BadgePreview } from "./badge";
import { ButtonPreview } from "./button";
import { CardPreview } from "./card";
import { CheckboxPreview } from "./checkbox";
import { ChipPreview } from "./chip";
import { ChoiceboxPreview } from "./choicebox";
import { EmptyPreview } from "./empty";
import { FormPreview } from "./form";
import { HeadingPreview } from "./heading";
import { InlineListPreview } from "./inline-list";
import { LabelPreview } from "./label";
import { OTPInputPreview } from "./otp-input";
import { PasswordInputPreview } from "./password-input";
import { ProgressPreview } from "./progress";
import { RadioPreview } from "./radio";
import { SearchInputPreview } from "./search-input";
import { SegmentedControlPreview } from "./segmented-control";
import { SeparatorPreview } from "./separator";
import { SkeletonPreview } from "./skeleton";
import { SliderPreview } from "./slider";
import { SwitchPreview } from "./switch";
import { TextInputPreview } from "./text-input";
import { TextareaInputPreview } from "./textarea-input";

export const componentPreviews: Record<ComponentName, React.ComponentType> = {
  accordion: AccordionPreview,
  "action-input": ActionInputPreview,
  alert: AlertPreview,
  avatar: AvatarPreview,
  badge: BadgePreview,
  button: ButtonPreview,
  card: CardPreview,
  checkbox: CheckboxPreview,
  chip: ChipPreview,
  choicebox: ChoiceboxPreview,
  empty: EmptyPreview,
  form: FormPreview,
  heading: HeadingPreview,
  "inline-list": InlineListPreview,
  label: LabelPreview,
  "otp-input": OTPInputPreview,
  "password-input": PasswordInputPreview,
  progress: ProgressPreview,
  radio: RadioPreview,
  "search-input": SearchInputPreview,
  "segmented-control": SegmentedControlPreview,
  separator: SeparatorPreview,
  skeleton: SkeletonPreview,
  slider: SliderPreview,
  switch: SwitchPreview,
  "text-input": TextInputPreview,
  "textarea-input": TextareaInputPreview,
};
