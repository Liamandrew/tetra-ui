import { cva, type VariantProps } from "class-variance-authority";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { type GestureResponderEvent, Pressable, View } from "react-native";
import Animated from "react-native-reanimated";
import { cn } from "@/registry/lib/utils";
import { CheckIcon } from "@/registry/ui/icons";
import { Slot } from "@/registry/ui/slot";
import { Text } from "@/registry/ui/text";

// Constants
const COLOR_TRANSITION = {
  transitionDuration: 200,
  transitionProperty: ["backgroundColor" as const, "borderColor" as const],
};

const STATUS_LABEL = {
  current: "current",
  done: "done",
  upcoming: "not started",
} as const;

// Types
export type StepperDirection = "horizontal" | "vertical";
export type StepperStatus = "current" | "done" | "upcoming";
type StepperSize = NonNullable<
  VariantProps<typeof stepperIndicatorVariants>["size"]
>;

type StepperContextValue = {
  direction: StepperDirection;
  disabled: boolean;
  setValue: (value: number) => void;
  size: StepperSize;
  value: number;
};

type StepperPositionContextValue = {
  last: boolean;
  step: number;
};

export type StepperItemContextValue = StepperPositionContextValue & {
  disabled: boolean;
  status: StepperStatus;
};

export type StepperProps = React.ComponentProps<typeof View> & {
  /** Current step, counted from 1. Pass one more than the last to finish. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  direction?: StepperDirection;
  size?: StepperSize;
  /** Disables every trigger. */
  disabled?: boolean;
};

export type StepperItemProps = React.ComponentProps<typeof View> & {
  /** Overrides the status worked out from the stepper's value. */
  status?: StepperStatus;
  disabled?: boolean;
};

export type StepperTriggerProps = Omit<
  React.ComponentPropsWithRef<typeof Pressable>,
  "children"
> & {
  asChild?: boolean;
  children?: React.ReactNode;
};

export type StepperRailProps = React.ComponentProps<typeof View>;
export type StepperIndicatorProps = React.ComponentProps<
  typeof Animated.View
> & {
  /** Replaces the default number and check. Pass `null` for a plain dot. */
  children?: React.ReactNode;
};
export type StepperIndicatorTextProps = React.ComponentProps<typeof Text>;
export type StepperIndicatorIconProps = {
  children: React.ReactNode;
  className?: string;
};
export type StepperSeparatorProps = React.ComponentProps<typeof View>;
export type StepperContentProps = React.ComponentProps<typeof View>;
export type StepperTitleProps = React.ComponentProps<typeof Text>;
export type StepperDescriptionProps = React.ComponentProps<typeof Text>;

// Context
const StepperContext = createContext<StepperContextValue | null>(null);
const StepperPositionContext =
  createContext<StepperPositionContextValue | null>(null);
const StepperItemContext = createContext<StepperItemContextValue | null>(null);
const StepperTriggerContext = createContext(false);

const useStepper = () => {
  const context = useContext(StepperContext);
  if (!context) {
    throw new Error("Stepper components must be used within a Stepper");
  }
  return context;
};

export const useStepperItem = () => {
  const context = useContext(StepperItemContext);
  if (!context) {
    throw new Error(
      "StepperItem subcomponents must be used within a StepperItem"
    );
  }
  return context;
};

// Utils
const getStatus = (step: number, value: number): StepperStatus => {
  if (step < value) {
    return "done";
  }
  return step === value ? "current" : "upcoming";
};

// Components
export const Stepper = ({
  children,
  className,
  defaultValue = 1,
  direction = "vertical",
  disabled = false,
  onValueChange,
  size = "default",
  value: valueProp,
  ...props
}: StepperProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const isControlled = valueProp !== undefined;
  const value = valueProp ?? internalValue;

  const setValue = useCallback(
    (nextValue: number) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [isControlled, onValueChange]
  );

  const ctx = useMemo(
    () => ({ direction, disabled, setValue, size, value }),
    [direction, disabled, setValue, size, value]
  );

  const items = useMemo(() => {
    const childArray = Children.toArray(children);
    return childArray.map((child, index) => {
      const step = index + 1;
      return (
        <StepperPositionContext.Provider
          key={isValidElement(child) && child.key !== null ? child.key : step}
          value={{ last: step === childArray.length, step }}
        >
          {child}
        </StepperPositionContext.Provider>
      );
    });
  }, [children]);

  return (
    <StepperContext.Provider value={ctx}>
      <View
        className={cn(
          "w-full",
          direction === "horizontal" && "flex-row",
          className
        )}
        data-slot="stepper"
        {...props}
      >
        {items}
      </View>
    </StepperContext.Provider>
  );
};

export const StepperItem = ({
  children,
  className,
  disabled = false,
  status: statusProp,
  ...props
}: StepperItemProps) => {
  const stepper = useStepper();
  const position = useContext(StepperPositionContext);
  if (!position) {
    throw new Error("StepperItem must be used within a Stepper");
  }
  const { last, step } = position;
  const status = statusProp ?? getStatus(step, stepper.value);
  const isDisabled = disabled || stepper.disabled;

  const ctx = useMemo(
    () => ({ disabled: isDisabled, last, status, step }),
    [isDisabled, last, status, step]
  );

  return (
    <StepperItemContext.Provider value={ctx}>
      <View
        className={cn(
          stepperLayoutVariants({ direction: stepper.direction }),
          // The last step has no line to fill, so it hugs its content.
          stepper.direction === "horizontal" && (last ? "shrink" : "flex-1"),
          className
        )}
        data-slot="stepper-item"
        {...props}
      >
        {children}
      </View>
    </StepperItemContext.Provider>
  );
};

export const StepperTrigger = ({
  accessibilityState,
  asChild,
  children,
  className,
  disabled,
  onPress,
  ...props
}: StepperTriggerProps) => {
  const { direction, setValue } = useStepper();
  const item = useStepperItem();
  const child =
    asChild && isValidElement<React.ComponentProps<typeof Pressable>>(children)
      ? children
      : null;
  const isDisabled = item.disabled || !!disabled || !!child?.props.disabled;
  const state = {
    selected: item.status === "current",
    ...accessibilityState,
    ...child?.props.accessibilityState,
    disabled: isDisabled,
  };

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (isDisabled) {
        return;
      }
      onPress?.(event);
      setValue(item.step);
    },
    [isDisabled, item.step, onPress, setValue]
  );

  // Slot gives child props precedence, so apply the lock to the child too.
  const content =
    child && isDisabled
      ? cloneElement(child, {
          accessibilityState: state,
          disabled: true,
          onPress: undefined,
        })
      : children;
  const Comp = asChild ? Slot.Pressable : Pressable;

  return (
    <StepperTriggerContext.Provider value>
      <Comp
        accessibilityRole="button"
        accessibilityState={state}
        className={cn(
          !asChild && [
            stepperLayoutVariants({ direction }),
            "active:opacity-75 disabled:opacity-50",
            direction === "vertical" && "flex-1",
          ],
          className
        )}
        data-slot="stepper-trigger"
        disabled={isDisabled}
        onPress={handlePress}
        {...props}
      >
        {content}
      </Comp>
    </StepperTriggerContext.Provider>
  );
};

/** Lines the indicator up with its separator. */
export const StepperRail = ({ className, ...props }: StepperRailProps) => {
  const { direction } = useStepper();
  return (
    <View
      className={cn(
        "items-center",
        direction === "horizontal" && "flex-row",
        className
      )}
      data-slot="stepper-rail"
      {...props}
    />
  );
};

export const StepperIndicator = ({
  children,
  className,
  style,
  ...props
}: StepperIndicatorProps) => {
  const { size } = useStepper();
  const { status, step } = useStepperItem();
  const isInTrigger = useContext(StepperTriggerContext);

  const content =
    children === undefined ? (
      status === "done" ? (
        <StepperIndicatorIcon>
          <CheckIcon strokeWidth={2.5} />
        </StepperIndicatorIcon>
      ) : (
        step
      )
    ) : (
      children
    );

  return (
    <Animated.View
      accessibilityLabel={`Step ${step}, ${STATUS_LABEL[status]}`}
      // Inside a trigger, the label is read as part of the button.
      accessible={!isInTrigger}
      className={cn(stepperIndicatorVariants({ size, status }), className)}
      data-slot="stepper-indicator"
      style={[COLOR_TRANSITION, style]}
      {...props}
    >
      {Children.map(content, (child) =>
        typeof child === "string" || typeof child === "number" ? (
          <StepperIndicatorText>{child}</StepperIndicatorText>
        ) : (
          child
        )
      )}
    </Animated.View>
  );
};

export const StepperIndicatorText = ({
  className,
  ...props
}: StepperIndicatorTextProps) => {
  const { size } = useStepper();
  const { status } = useStepperItem();
  return (
    <Text
      adjustsFontSizeToFit
      className={cn(stepperIndicatorTextVariants({ size, status }), className)}
      data-slot="stepper-indicator-text"
      numberOfLines={1}
      {...props}
    />
  );
};

export const StepperIndicatorIcon = ({
  children,
  className,
  ...props
}: StepperIndicatorIconProps) => {
  const { size } = useStepper();
  const { status } = useStepperItem();
  const child = Children.only(children);

  if (!isValidElement<StepperIndicatorIconProps>(child)) {
    if (__DEV__) {
      throw new Error(
        "StepperIndicatorIcon expects a single React element as children"
      );
    }
    return null;
  }

  return cloneElement(child, {
    ...props,
    className: cn(
      stepperIndicatorIconVariants({ size, status }),
      className,
      child.props.className
    ),
  });
};

/** The line to the next step. Renders nothing after the last one. */
export const StepperSeparator = ({
  className,
  style,
  ...props
}: StepperSeparatorProps) => {
  const { direction } = useStepper();
  const { last, status } = useStepperItem();

  if (last) {
    return null;
  }

  return (
    <Animated.View
      className={cn(
        stepperSeparatorVariants({ direction, done: status === "done" }),
        className
      )}
      data-slot="stepper-separator"
      style={[COLOR_TRANSITION, style]}
      {...props}
    />
  );
};

export const StepperContent = ({
  className,
  ...props
}: StepperContentProps) => {
  const { direction, size } = useStepper();
  const { last } = useStepperItem();
  return (
    <View
      className={cn(
        stepperContentVariants({ direction, last, size }),
        className
      )}
      data-slot="stepper-content"
      {...props}
    />
  );
};

export const StepperTitle = ({ className, ...props }: StepperTitleProps) => {
  const { direction } = useStepper();
  const { status } = useStepperItem();
  return (
    <Text
      className={cn(
        "font-medium",
        direction === "horizontal" ? "text-sm" : "text-base",
        status === "upcoming" && "text-muted-foreground",
        className
      )}
      data-slot="stepper-title"
      {...props}
    />
  );
};

export const StepperDescription = ({
  className,
  ...props
}: StepperDescriptionProps) => {
  const { direction } = useStepper();
  return (
    <Text
      className={cn(
        "text-muted-foreground",
        direction === "horizontal" ? "text-xs" : "text-sm",
        className
      )}
      data-slot="stepper-description"
      {...props}
    />
  );
};

// Styles
const stepperLayoutVariants = cva("", {
  variants: {
    direction: {
      horizontal: "gap-2",
      vertical: "flex-row gap-3",
    },
  },
});

const stepperIndicatorVariants = cva(
  "shrink-0 items-center justify-center rounded-full border",
  {
    defaultVariants: {
      size: "default",
      status: "upcoming",
    },
    variants: {
      size: {
        default: "size-8",
        lg: "size-10",
        sm: "size-6",
      },
      status: {
        current: "border-primary bg-primary",
        done: "border-primary bg-primary",
        upcoming: "border-border bg-background dark:border-primary/20",
      },
    },
  }
);

const indicatorForeground = {
  current: "text-primary-foreground",
  done: "text-primary-foreground",
  upcoming: "text-muted-foreground",
} satisfies Record<StepperStatus, string>;

const stepperIndicatorTextVariants = cva("font-semibold tabular-nums", {
  variants: {
    size: {
      default: "text-sm",
      lg: "text-base",
      sm: "text-xs",
    },
    status: indicatorForeground,
  },
});

const stepperIndicatorIconVariants = cva("", {
  variants: {
    size: {
      default: "size-4",
      lg: "size-5",
      sm: "size-3",
    },
    status: indicatorForeground,
  },
});

const stepperSeparatorVariants = cva("flex-1 rounded-full", {
  variants: {
    direction: {
      horizontal: "mx-2 h-0.5",
      vertical: "my-1.5 min-h-5 w-0.5",
    },
    done: {
      false: "bg-border dark:bg-primary/20",
      true: "bg-primary",
    },
  },
});

const stepperContentVariants = cva("", {
  compoundVariants: [
    // Center the first line of text on the indicator.
    { class: "pt-1", direction: "vertical", size: "default" },
    { class: "pt-2", direction: "vertical", size: "lg" },
    { class: "pb-4", direction: "vertical", last: false },
    { class: "pr-2", direction: "horizontal", last: false },
  ],
  variants: {
    direction: {
      horizontal: "",
      vertical: "flex-1",
    },
    last: {
      false: "",
      true: "",
    },
    size: {
      default: "",
      lg: "",
      sm: "",
    },
  },
});
