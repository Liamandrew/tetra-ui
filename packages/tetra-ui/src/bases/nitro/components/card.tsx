import { Text, type TextProps, View, type ViewProps } from "nitro-ui-renderer";
import { cn } from "@/registry/lib/utils";

// Components
export const Card = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("bg-card flex flex-col gap-6 rounded-2xl py-5", className)}
      {...props}
    />
  );
};

export const CardHeader = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("flex flex-col items-start gap-1 px-4", className)}
      {...props}
    />
  );
};

export const CardTitle = ({ className, ...props }: TextProps) => {
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <Text
      {...rendererProps}
      {...props}
      className={cn(
        "text-foreground text-xl leading-none font-semibold",
        className
      )}
    />
  );
};

export const CardDescription = ({ className, ...props }: TextProps) => {
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <Text
      {...rendererProps}
      {...props}
      className={cn("text-muted-foreground text-sm", className)}
    />
  );
};

export const CardContent = ({ className, ...props }: ViewProps) => {
  return <View className={cn("px-4", className)} {...props} />;
};

export const CardFooter = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("flex flex-row items-center px-4", className)}
      {...props}
    />
  );
};
