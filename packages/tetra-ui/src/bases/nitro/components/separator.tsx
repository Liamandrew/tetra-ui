import { cva, type VariantProps } from "class-variance-authority";
import { View, type ViewProps } from "nitro-ui-renderer";
import { cn } from "@/registry/lib/utils";

// Types
export type SeparatorProps = ViewProps & VariantProps<typeof separatorVariants>;

// Components
export const Separator = ({
  className,
  orientation,
  thickness,
  ...props
}: SeparatorProps) => {
  return (
    <View
      className={cn(separatorVariants({ className, orientation, thickness }))}
      {...props}
    />
  );
};

// Styles
const separatorVariants = cva("bg-border", {
  compoundVariants: [
    {
      class: "h-px",
      orientation: "horizontal",
      thickness: "thin",
    },
    {
      class: "h-1",
      orientation: "horizontal",
      thickness: "thick",
    },
    {
      class: "w-px",
      orientation: "vertical",
      thickness: "thin",
    },
    {
      class: "w-1",
      orientation: "vertical",
      thickness: "thick",
    },
  ],
  defaultVariants: {
    orientation: "horizontal",
    thickness: "thin",
  },
  variants: {
    orientation: {
      horizontal: "w-full",
      vertical: "h-full",
    },
    thickness: {
      thick: "",
      thin: "",
    },
  },
});
