import { cva, type VariantProps } from "class-variance-authority";
import { Text, type TextProps, View, type ViewProps } from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  useContext,
  useMemo,
} from "react";
import { cn } from "@/registry/lib/utils";

// Types
type InternalBadgeContextType = VariantProps<typeof badgeVariants>;

type BadgeTextProps = Omit<TextProps, "iosRenderer" | "numberOfLines"> & {
  iosRenderer?: "core-text" | "label";
  numberOfLines?: 1;
};

type BadgeIconProps = {
  children: React.ReactNode;
  className?: string;
};

export type BadgeProps = ViewProps &
  InternalBadgeContextType & {
    children: React.ReactNode;
  };

// Context
const BadgeContext = createContext<InternalBadgeContextType | null>(null);

const useBadgeContext = () => {
  const context = useContext(BadgeContext);
  if (!context) {
    throw new Error("useBadgeContext must be used within a Badge component");
  }
  return context;
};

// Components
export const Badge = ({
  children,
  className,
  variant,
  ...props
}: BadgeProps) => {
  const ctx = useMemo(() => ({ variant }), [variant]);

  return (
    <BadgeContext.Provider value={ctx}>
      <View className={cn(badgeVariants({ className, variant }))} {...props}>
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            return <BadgeText>{child}</BadgeText>;
          }

          return child;
        })}
      </View>
    </BadgeContext.Provider>
  );
};

export const BadgeText = ({
  className,
  iosRenderer = "core-text",
  numberOfLines = 1,
  ...props
}: BadgeTextProps) => {
  const ctx = useBadgeContext();

  return (
    <Text
      {...props}
      className={cn(badgeTextVariants(ctx), className)}
      iosRenderer={iosRenderer}
      lineHeight={undefined}
      numberOfLines={numberOfLines}
    />
  );
};

export const BadgeIcon = ({
  children,
  className,
  ...props
}: BadgeIconProps) => {
  const ctx = useBadgeContext();
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error("BadgeIcon expects a single React element as children");
    }
    return null;
  }

  return cloneElement(child as React.ReactElement<{ className?: string }>, {
    ...props,
    className: cn(badgeIconVariants(ctx), className),
  });
};

// Styles
const badgeVariants = cva(
  "border-border flex shrink-0 flex-row items-center justify-center gap-1.5 self-start overflow-hidden rounded-md border px-2 py-1",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-primary border-transparent",
        destructive: "bg-destructive border-transparent",
        outline: "bg-transparent",
        secondary: "bg-secondary border-transparent",
      },
    },
  }
);

const badgeTextVariants = cva("text-sm font-semibold", {
  defaultVariants: {
    variant: "default",
  },
  variants: {
    variant: {
      default: "text-primary-foreground",
      destructive: "text-white",
      outline: "text-foreground",
      secondary: "text-secondary-foreground",
    },
  },
});

const badgeIconVariants = cva("size-4", {
  defaultVariants: {
    variant: "default",
  },
  variants: {
    variant: {
      default: "text-primary-foreground",
      destructive: "text-white",
      outline: "text-foreground",
      secondary: "text-secondary-foreground",
    },
  },
});
