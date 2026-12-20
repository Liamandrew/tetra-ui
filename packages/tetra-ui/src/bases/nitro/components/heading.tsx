import { cva, type VariantProps } from "class-variance-authority";
import { Text, type TextProps } from "nitro-ui-renderer";
import { cn } from "@/registry/lib/utils";

// Types
export type HeadingProps = TextProps & VariantProps<typeof headingVariants>;

// Components
export const Heading = ({
  children,
  className,
  level,
  ...props
}: HeadingProps) => {
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <Text
      {...rendererProps}
      {...props}
      className={cn(headingVariants({ className, level }))}
    >
      {children}
    </Text>
  );
};

// Styles
const headingVariants = cva("text-foreground font-bold tracking-tight", {
  defaultVariants: {
    level: "1",
  },
  variants: {
    level: {
      "1": "text-4xl",
      "2": "text-3xl",
      "3": "text-2xl",
      "4": "text-xl",
      "5": "text-lg",
      "6": "text-base",
    },
  },
});
