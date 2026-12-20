import { cva, type VariantProps } from "class-variance-authority";
import { Text, type TextProps, View, type ViewProps } from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  useContext,
  useMemo,
} from "react";
import { createSlots } from "@/registry/lib/slots";
import { cn } from "@/registry/lib/utils";

const alertSlots = createSlots<"action" | "icon">({
  errorMessage: "Alert parts must be rendered inside Alert",
});

// Types
type AlertVariant = VariantProps<typeof alertVariants>["variant"];

type AlertContextValue = {
  variant: AlertVariant;
};

export type AlertProps = ViewProps &
  VariantProps<typeof alertVariants> & {
    children?: React.ReactNode;
  };

type AlertIconProps = {
  children: React.ReactNode;
  className?: string;
};

type ClassNameElement = React.ReactElement<{ className?: string }>;

// Context
const AlertContext = createContext<AlertContextValue | null>(null);

const useAlertContext = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error("Alert components must be used within an Alert");
  }
  return context;
};

const AlertLayout = ({
  children,
  className,
  variant = "default",
  ...props
}: AlertProps) => {
  const hasAction = alertSlots.useHasSlot("action");

  return (
    <View
      className={cn(
        alertVariants({ className, variant }),
        "flex flex-row items-start gap-2",
        hasAction && "pr-24"
      )}
      {...props}
    >
      <alertSlots.Outlet name="icon" />
      <View className="min-w-0 flex-1 flex-col gap-0.5">{children}</View>
      <alertSlots.Outlet name="action" />
    </View>
  );
};

// Components
export const Alert = ({
  children,
  variant = "default",
  ...props
}: AlertProps) => {
  const ctx = useMemo(() => ({ variant }), [variant]);

  return (
    <AlertContext.Provider value={ctx}>
      <alertSlots.Provider>
        <AlertLayout variant={variant} {...props}>
          {children}
        </AlertLayout>
      </alertSlots.Provider>
    </AlertContext.Provider>
  );
};

export const AlertIcon = ({
  children,
  className,
  ...props
}: AlertIconProps) => {
  const { variant } = useAlertContext();
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error("AlertIcon expects a single React element as children");
    }
    return null;
  }

  const element = child as ClassNameElement;

  return (
    <alertSlots.Fill name="icon">
      <View className="shrink-0 pt-0.5">
        {cloneElement(element, {
          ...props,
          className: cn(
            alertIconVariants({ variant }),
            className,
            element.props.className
          ),
        })}
      </View>
    </alertSlots.Fill>
  );
};

export const AlertTitle = ({ className, ...props }: TextProps) => {
  const { variant } = useAlertContext();
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <Text
      {...rendererProps}
      {...props}
      className={cn(alertTitleVariants({ variant }), className)}
    />
  );
};

export const AlertDescription = ({ className, ...props }: TextProps) => {
  const { variant } = useAlertContext();
  const rendererProps =
    props.iosRenderer === undefined ? { iosRenderer: "label" as const } : {};

  return (
    <Text
      {...rendererProps}
      {...props}
      className={cn(alertDescriptionVariants({ variant }), className)}
    />
  );
};

export const AlertAction = ({ className, ...props }: ViewProps) => {
  return (
    <alertSlots.Fill name="action">
      <View className={cn("absolute top-2 right-2", className)} {...props} />
    </alertSlots.Fill>
  );
};

// Styles
const alertVariants = cva(
  "bg-card dark:bg-muted relative w-full rounded-2xl px-4 py-3",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "",
        destructive: "",
        info: "",
        success: "",
        warning: "",
      },
    },
  }
);

const alertIconVariants = cva("size-4", {
  variants: {
    variant: {
      default: "text-foreground",
      destructive: "text-destructive",
      info: "text-info",
      success: "text-success",
      warning: "text-warning",
    },
  },
});

const alertTitleVariants = cva("text-sm leading-snug font-medium", {
  variants: {
    variant: {
      default: "text-foreground",
      destructive: "text-destructive",
      info: "text-info",
      success: "text-success",
      warning: "text-warning",
    },
  },
});

const alertDescriptionVariants = cva("text-sm", {
  variants: {
    variant: {
      default: "text-muted-foreground",
      destructive: "text-destructive/90",
      info: "text-info/90",
      success: "text-success/90",
      warning: "text-warning/90",
    },
  },
});
