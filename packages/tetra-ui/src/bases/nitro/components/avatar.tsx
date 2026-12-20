import { cva, type VariantProps } from "class-variance-authority";
import {
  Image,
  type ImageProps,
  Text,
  View,
  type ViewProps,
} from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useMemo,
} from "react";
import { cn } from "@/registry/lib/utils";

// Types
type AvatarSize = NonNullable<VariantProps<typeof avatarVariants>["size"]>;

type AvatarContextValue = {
  size: AvatarSize;
};

export type AvatarProps = ViewProps &
  VariantProps<typeof avatarVariants> & {
    children?: React.ReactNode;
  };

export type AvatarImageProps = ImageProps;

export type AvatarFallbackProps = ViewProps & {
  children?: React.ReactNode;
};

export type AvatarBadgeProps = ViewProps & {
  children?: React.ReactNode;
};

type ClassNameElement = React.ReactElement<{ className?: string }>;

// Context
const AvatarContext = createContext<AvatarContextValue | null>(null);

const useAvatarContext = () => {
  const context = useContext(AvatarContext);
  if (!context) {
    throw new Error("Avatar components must be used within an Avatar");
  }
  return context;
};

// Components
export const Avatar = ({
  children,
  className,
  size = "default",
  ...props
}: AvatarProps) => {
  const ctx = useMemo(() => ({ size: size ?? "default" }), [size]);

  return (
    <AvatarContext.Provider value={ctx}>
      <View className={cn(avatarVariants({ className, size }))} {...props}>
        {children}
      </View>
    </AvatarContext.Provider>
  );
};

export const AvatarImage = ({
  className,
  resizeMode = "cover",
  ...props
}: AvatarImageProps) => {
  return (
    <Image
      className={cn("size-full rounded-full", className)}
      resizeMode={resizeMode}
      {...props}
    />
  );
};

export const AvatarFallback = ({
  children,
  className,
  ...props
}: AvatarFallbackProps) => {
  const { size } = useAvatarContext();

  return (
    <View
      className={cn(
        "bg-muted absolute inset-0 flex size-full items-center justify-center rounded-full",
        className
      )}
      {...props}
    >
      {Children.map(children, (child) => {
        if (typeof child === "string") {
          return (
            <Text
              className={cn(
                "text-muted-foreground font-medium",
                size === "sm" ? "text-xs" : "text-sm"
              )}
              iosRenderer="core-text"
              lineHeight={undefined}
              numberOfLines={1}
            >
              {child}
            </Text>
          );
        }

        return child;
      })}
    </View>
  );
};

export const AvatarBadge = ({
  children,
  className,
  ...props
}: AvatarBadgeProps) => {
  const { size } = useAvatarContext();

  return (
    <View className={cn(avatarBadgeVariants({ className, size }))} {...props}>
      {Children.map(children, (child) => {
        if (!isValidElement(child)) {
          return child;
        }

        const element = child as ClassNameElement;

        return cloneElement(element, {
          className: cn(
            size === "sm" ? "size-1.5" : "size-2",
            "text-primary-foreground",
            element.props.className
          ),
        });
      })}
    </View>
  );
};

export const AvatarGroup = ({ children, className, ...props }: ViewProps) => {
  return (
    <View className={cn("flex flex-row items-center", className)} {...props}>
      {Children.map(children, (child, index) => {
        if (!isValidElement(child)) {
          return child;
        }

        const element = child as ClassNameElement;
        const overlapClassName = index > 0 ? "-ml-2" : undefined;

        return cloneElement(element, {
          className: cn(
            overlapClassName,
            "border-background border-2",
            element.props.className
          ),
        });
      })}
    </View>
  );
};

export const AvatarGroupCount = ({
  children,
  className,
  ...props
}: ViewProps & { children?: React.ReactNode }) => {
  return (
    <View
      className={cn(
        "bg-muted relative flex size-8 shrink-0 items-center justify-center rounded-full",
        className
      )}
      {...props}
    >
      {Children.map(children, (child) => {
        if (typeof child === "string") {
          return (
            <Text
              className="text-muted-foreground text-sm font-medium"
              iosRenderer="core-text"
              lineHeight={undefined}
              numberOfLines={1}
            >
              {child}
            </Text>
          );
        }

        return child;
      })}
    </View>
  );
};

// Styles
const avatarVariants = cva(
  "border-border relative flex shrink-0 items-center justify-center rounded-full border",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "size-8",
        lg: "size-10",
        sm: "size-6",
      },
    },
  }
);

const avatarBadgeVariants = cva(
  "border-background bg-primary absolute flex items-center justify-center rounded-full border-2",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        default: "right-0 bottom-0 size-2.5",
        lg: "right-0 bottom-0 size-3",
        sm: "right-0 bottom-0 size-2",
      },
    },
  }
);
