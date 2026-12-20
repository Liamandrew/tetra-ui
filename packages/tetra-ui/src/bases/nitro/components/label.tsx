import { Text, type TextProps } from "nitro-ui-renderer";
import { cn } from "@/registry/lib/utils";

// Types
export type LabelProps = TextProps;

// Components
export const Label = ({ children, className, ...props }: LabelProps) => {
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <Text
      {...rendererProps}
      {...props}
      className={cn("text-foreground font-semibold", className)}
    >
      {children}
    </Text>
  );
};
