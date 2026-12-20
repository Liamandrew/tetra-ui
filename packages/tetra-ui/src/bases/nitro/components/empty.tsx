import { cva, type VariantProps } from "class-variance-authority";
import { View, type ViewProps } from "nitro-ui-renderer";
import { Children, cloneElement } from "react";
import { cn } from "@/registry/lib/utils";
import { Text, type TextProps } from "@/registry/ui/text";

// Types
type EmptyMediaProps = ViewProps & VariantProps<typeof emptyMediaVariants>;

// Components
export const Empty = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn(
        "flex w-full min-w-0 flex-col items-center justify-center gap-4 rounded-xl p-6",
        className
      )}
      {...props}
    />
  );
};

export const EmptyHeader = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("flex max-w-sm flex-col items-center gap-0.5", className)}
      {...props}
    />
  );
};

export const EmptyMedia = ({
  className,
  variant = "default",
  ...props
}: EmptyMediaProps) => {
  return (
    <View
      className={cn(emptyMediaVariants({ className, variant }))}
      {...props}
    />
  );
};

export const EmptyMediaIcon = ({
  children,
  className,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error(
        "EmptyMediaIcon expects a single React element as children"
      );
    }
    return null;
  }

  return cloneElement(child as React.ReactElement<{ className?: string }>, {
    ...props,
    className: cn("size-5", className),
  });
};

export const EmptyTitle = ({ className, ...props }: TextProps) => {
  return (
    <Text
      className={cn(
        "text-center text-base font-medium tracking-tight",
        className
      )}
      {...props}
    />
  );
};

export const EmptyDescription = ({ className, ...props }: TextProps) => {
  return (
    <Text
      className={cn(
        "text-muted-foreground text-center text-sm leading-relaxed",
        className
      )}
      {...props}
    />
  );
};

export const EmptyContent = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-2.5",
        className
      )}
      {...props}
    />
  );
};

// Styles
const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "bg-muted flex shrink-0 items-center justify-center rounded-full p-2.5",
      },
    },
  }
);
