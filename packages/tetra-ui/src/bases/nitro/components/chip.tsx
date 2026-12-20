import { cva, type VariantProps } from "class-variance-authority";
import {
  AnimationCurve,
  GestureRecognizerState,
  LongPressGestureRecognizer,
  Text,
  type TextProps,
  View,
  type ViewProps,
} from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { cn } from "@/registry/lib/utils";

// Types
type InternalChipContextType = VariantProps<typeof chipVariants> & {
  disabled?: boolean;
};

type ChipTextProps = Omit<TextProps, "iosRenderer" | "numberOfLines"> & {
  iosRenderer?: "core-text" | "label";
  numberOfLines?: 1;
};

type ChipIconProps = {
  children: React.ReactNode;
  className?: string;
};

export type ChipProps = Omit<ViewProps, "children"> &
  InternalChipContextType & {
    children: React.ReactNode;
    onPress?: () => void;
  };

// Context
const ChipContext = createContext<InternalChipContextType | null>(null);

const useChipContext = () => {
  const context = useContext(ChipContext);
  if (!context) {
    throw new Error("useChipContext must be used within a Chip component");
  }
  return context;
};

// Components
export const Chip = ({
  children,
  className,
  disabled,
  variant,
  onPress,
  gestureRecognizers,
  isUserInteractionEnabled,
  ...props
}: ChipProps) => {
  const onPressRef = useRef(onPress);
  const disabledRef = useRef(Boolean(disabled));

  onPressRef.current = onPress;
  disabledRef.current = Boolean(disabled);

  const ctx = useMemo(() => ({ disabled, variant }), [disabled, variant]);

  const pressGesture = useMemo(() => {
    const animatePress = (
      view: Parameters<
        NonNullable<LongPressGestureRecognizer["onLongPress"]>
      >[1],
      pressed: boolean
    ) => {
      const animator = view.animate(
        pressed ? 0.08 : 0.14,
        AnimationCurve.EaseOut,
        () => {
          view.opacity = pressed ? 0.72 : 1;
        }
      );
      animator.startAnimation();
    };

    const recognizer = new LongPressGestureRecognizer();
    recognizer.minimumPressDuration = 0;
    recognizer.allowableMovement = 16;
    recognizer.onLongPress = ({ state }, view) => {
      if (disabledRef.current) {
        return;
      }
      if (state === GestureRecognizerState.Began) {
        animatePress(view, true);
      } else if (
        state === GestureRecognizerState.Ended ||
        state === GestureRecognizerState.Cancelled ||
        state === GestureRecognizerState.Failed
      ) {
        animatePress(view, false);
        if (state === GestureRecognizerState.Ended) {
          onPressRef.current?.();
        }
      }
    };
    return recognizer;
  }, []);

  useEffect(() => {
    pressGesture.isEnabled = !disabled && Boolean(onPress);
  }, [disabled, onPress, pressGesture]);

  useEffect(() => {
    return () => {
      pressGesture.dispose();
    };
  }, [pressGesture]);

  const combinedGestures = useMemo(() => {
    const list = [
      ...(onPress ? [pressGesture] : []),
      ...(gestureRecognizers ?? []),
    ];
    return list.length > 0 ? list : undefined;
  }, [gestureRecognizers, onPress, pressGesture]);

  return (
    <ChipContext.Provider value={ctx}>
      <View
        className={cn(
          chipVariants({ className, variant }),
          disabled && "opacity-50"
        )}
        gestureRecognizers={combinedGestures}
        isUserInteractionEnabled={disabled ? false : isUserInteractionEnabled}
        {...props}
      >
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            return <ChipText>{child}</ChipText>;
          }

          return child;
        })}
      </View>
    </ChipContext.Provider>
  );
};

export const ChipText = ({
  className,
  iosRenderer = "core-text",
  numberOfLines = 1,
  ...props
}: ChipTextProps) => {
  const ctx = useChipContext();

  return (
    <Text
      {...props}
      className={cn(chipTextVariants(ctx), className)}
      iosRenderer={iosRenderer}
      lineHeight={undefined}
      numberOfLines={numberOfLines}
    />
  );
};

export const ChipIcon = ({ children, className, ...props }: ChipIconProps) => {
  const ctx = useChipContext();
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error("ChipIcon expects a single React element as children");
    }
    return null;
  }

  return cloneElement(child as React.ReactElement<{ className?: string }>, {
    ...props,
    className: cn(chipIconVariants(ctx), className),
  });
};

// Styles
const chipVariants = cva(
  "flex shrink-0 flex-row items-center justify-center gap-1 self-start overflow-hidden rounded-full px-2.5 py-1.5",
  {
    defaultVariants: {
      variant: "default",
    },
    variants: {
      variant: {
        default: "bg-primary",
        destructive: "bg-destructive dark:bg-destructive/60",
        outline:
          "border-border bg-card dark:border-input dark:bg-input/30 border",
        secondary: "bg-secondary",
      },
    },
  }
);

const chipTextVariants = cva("text-sm font-semibold", {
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

const chipIconVariants = cva("size-4", {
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
