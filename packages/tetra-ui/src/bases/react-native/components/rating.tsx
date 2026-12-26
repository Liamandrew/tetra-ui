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
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  Pressable,
  View,
} from "react-native";
import { cn } from "@/registry/lib/utils";
import { StarIcon } from "@/registry/ui/icons";

// Constants
const ACTIONS = [{ name: "increment" }, { name: "decrement" }];

// Types
type RatingSize = NonNullable<VariantProps<typeof ratingIconVariants>["size"]>;

type RatingContextValue = {
  disabled: boolean;
  invalid: boolean;
  readOnly: boolean;
  select: (value: number) => void;
  size: RatingSize;
  value: number;
};

type RatingItemContextValue = {
  /** How much of the icon is filled, from 0 to 1. */
  fill: number;
};

export type RatingProps = React.ComponentProps<typeof View> & {
  /** Fractions fill part of an icon. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  size?: RatingSize;
  /** Shows the rating without letting it change. */
  readOnly?: boolean;
  /** Lets the current rating be pressed again to reset it to 0. */
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
};

export type RatingItemProps = Omit<
  React.ComponentProps<typeof Pressable>,
  "children"
> & {
  /** Rating this item selects, counted from 1. */
  value: number;
  /** Replaces the default star. */
  children?: React.ReactNode;
};

export type RatingItemIconProps = {
  children: React.ReactNode;
  className?: string;
};

type RatingIconElementProps = {
  className?: string;
  fill?: string;
};

// Context
const RatingContext = createContext<RatingContextValue | null>(null);
const RatingItemContext = createContext<RatingItemContextValue | null>(null);

const useRating = () => {
  const context = useContext(RatingContext);
  if (!context) {
    throw new Error("Rating components must be used within a Rating");
  }
  return context;
};

const useRatingItem = () => {
  const context = useContext(RatingItemContext);
  if (!context) {
    throw new Error("RatingItemIcon must be used within a RatingItem");
  }
  return context;
};

// Utils
const clamp = (value: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;

// Components
export const Rating = ({
  accessibilityState,
  children,
  className,
  clearable = false,
  defaultValue = 0,
  disabled = false,
  invalid = false,
  max = 5,
  onAccessibilityAction,
  onValueChange,
  readOnly = false,
  size = "default",
  value: valueProp,
  ...props
}: RatingProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const isControlled = valueProp !== undefined;
  const value = clamp(valueProp ?? internalValue, max);
  const enabled = !(disabled || readOnly);

  const setValue = useCallback(
    (nextValue: number) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [isControlled, onValueChange]
  );

  const select = useCallback(
    (nextValue: number) => {
      if (nextValue !== value) {
        setValue(nextValue);
      } else if (clearable) {
        setValue(0);
      }
    },
    [clearable, setValue, value]
  );

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    onAccessibilityAction?.(event);
    if (!enabled) {
      return;
    }
    const { actionName } = event.nativeEvent;
    // Step to whole ratings, even from a fraction.
    if (actionName === "increment" && value < max) {
      setValue(Math.min(max, Math.floor(value) + 1));
    }
    if (actionName === "decrement" && value > (clearable ? 0 : 1)) {
      setValue(Math.ceil(value) - 1);
    }
  };

  const ctx = useMemo(
    () => ({ disabled, invalid, readOnly, select, size, value }),
    [disabled, invalid, readOnly, select, size, value]
  );

  return (
    <RatingContext.Provider value={ctx}>
      <View
        accessibilityActions={enabled ? ACTIONS : undefined}
        accessibilityLabel="Rating"
        accessibilityRole={readOnly ? "image" : "adjustable"}
        accessibilityState={{ ...accessibilityState, disabled }}
        accessibilityValue={{ text: `${value} of ${max}` }}
        accessible
        className={cn(
          "flex-row items-center",
          !readOnly && "h-11",
          disabled && "opacity-50",
          className
        )}
        data-slot="rating"
        // Let presses through to a surrounding card or row.
        pointerEvents={readOnly ? "none" : undefined}
        {...props}
        onAccessibilityAction={handleAccessibilityAction}
      >
        {children ??
          Array.from({ length: max }, (_, index) => index + 1).map((item) => (
            <RatingItem key={item} value={item} />
          ))}
      </View>
    </RatingContext.Provider>
  );
};

export const RatingItem = ({
  children,
  className,
  disabled,
  onPress,
  value: itemValue,
  ...props
}: RatingItemProps) => {
  const rating = useRating();
  const { select } = rating;
  const fill = clamp(rating.value - itemValue + 1, 1);

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      onPress?.(event);
      select(itemValue);
    },
    [itemValue, onPress, select]
  );

  const ctx = useMemo(() => ({ fill }), [fill]);

  return (
    <RatingItemContext.Provider value={ctx}>
      <Pressable
        // The rating is read and adjusted as a single control.
        accessible={false}
        className={cn(
          "justify-center px-0.5 active:opacity-75",
          !rating.readOnly && "h-full",
          className
        )}
        data-slot="rating-item"
        disabled={rating.disabled || rating.readOnly || disabled}
        onPress={handlePress}
        {...props}
      >
        {children ?? (
          <RatingItemIcon>
            <StarIcon />
          </RatingItemIcon>
        )}
      </Pressable>
    </RatingItemContext.Provider>
  );
};

/** Draws the icon twice and clips the filled copy to show fractions. */
export const RatingItemIcon = ({
  children,
  className,
}: RatingItemIconProps) => {
  const { invalid, size } = useRating();
  const { fill } = useRatingItem();
  const child = Children.only(children);

  if (!isValidElement<RatingIconElementProps>(child)) {
    if (__DEV__) {
      throw new Error(
        "RatingItemIcon expects a single React element as children"
      );
    }
    return null;
  }

  return (
    <View data-slot="rating-item-icon">
      {cloneElement(child, {
        className: cn(
          ratingIconVariants({ size }),
          className,
          child.props.className,
          invalid ? "text-destructive" : "text-muted-foreground/40"
        ),
      })}
      {fill > 0 ? (
        <View
          className="absolute inset-y-0 left-0 overflow-hidden"
          data-slot="rating-item-fill"
          style={{ width: `${fill * 100}%` }}
        >
          {cloneElement(child, {
            className: cn(
              ratingIconVariants({ size }),
              "text-warning",
              className,
              child.props.className
            ),
            fill: "currentColor",
          })}
        </View>
      ) : null}
    </View>
  );
};

// Styles
const ratingIconVariants = cva("shrink-0", {
  defaultVariants: {
    size: "default",
  },
  variants: {
    size: {
      default: "size-6",
      lg: "size-8",
      sm: "size-4",
    },
  },
});
