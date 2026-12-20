import {
  Text as NitroText,
  type TextProps as NitroTextProps,
} from "nitro-ui-renderer";
import { cn } from "@/registry/lib/utils";

// Types
export type TextProps = NitroTextProps;

// Components
export const Text = ({ children, className, ...props }: TextProps) => {
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <NitroText
      {...rendererProps}
      {...props}
      className={cn("text-foreground font-normal", className)}
    >
      {children}
    </NitroText>
  );
};
