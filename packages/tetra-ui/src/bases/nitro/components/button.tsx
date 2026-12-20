import { NativeActivityIndicator } from "@tetra-ui/nitro-primitives";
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
import { useCSSVariable } from "uniwind";
import { cn } from "@/registry/lib/utils";

// Types
type InternalButtonContextType = VariantProps<typeof buttonVariants> & {
  busy?: boolean;
  disabled?: boolean;
};

type ButtonChildProps = Omit<TextProps, "iosRenderer" | "numberOfLines"> & {
  iosRenderer?: "core-text" | "label";
  numberOfLines?: 1;
};

export type ButtonProps = Omit<ViewProps, "children"> &
  InternalButtonContextType & {
    children: React.ReactNode;
    onPress?: () => void;
    onLongPress?: () => void;
  };

// Context
const ButtonContext = createContext<InternalButtonContextType | null>(null);

const useButtonContext = () => {
  const context = useContext(ButtonContext);
  if (!context) {
    throw new Error("useButtonContext must be used within a Button component");
  }
  return context;
};

// Components
export const Button = ({
  className,
  variant,
  size,
  busy,
  disabled,
  children,
  onPress,
  onLongPress,
  gestureRecognizers,
  isUserInteractionEnabled,
  ...props
}: ButtonProps) => {
  const isDisabled = Boolean(disabled || busy);
  const onPressRef = useRef(onPress);
  const onLongPressRef = useRef(onLongPress);
  const isDisabledRef = useRef(isDisabled);

  onPressRef.current = onPress;
  onLongPressRef.current = onLongPress;
  isDisabledRef.current = isDisabled;

  const ctx = useMemo(
    () => ({
      busy,
      disabled,
      size,
      variant,
    }),
    [variant, size, busy, disabled]
  );

  const builtInGestures = useMemo(() => {
    let longPressTimer: ReturnType<typeof setTimeout> | null = null;
    let didLongPress = false;

    const clearLongPressTimer = () => {
      if (longPressTimer !== null) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    };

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
          const nextScale = pressed ? 0.985 : 1;
          view.setScale(nextScale, nextScale, 1);
        }
      );
      animator.startAnimation();
    };

    const press = new LongPressGestureRecognizer();
    press.minimumPressDuration = 0;
    press.allowableMovement = 16;
    press.onLongPress = ({ state }, view) => {
      if (isDisabledRef.current) {
        return;
      }

      if (state === GestureRecognizerState.Began) {
        didLongPress = false;
        animatePress(view, true);
        if (onLongPressRef.current) {
          clearLongPressTimer();
          longPressTimer = setTimeout(() => {
            longPressTimer = null;
            if (!isDisabledRef.current) {
              didLongPress = true;
              onLongPressRef.current?.();
            }
          }, 450);
        }
        return;
      }

      if (
        state === GestureRecognizerState.Ended ||
        state === GestureRecognizerState.Cancelled ||
        state === GestureRecognizerState.Failed
      ) {
        clearLongPressTimer();
        animatePress(view, false);
        if (state === GestureRecognizerState.Ended && !didLongPress) {
          onPressRef.current?.();
        }
      }
    };

    return { clearLongPressTimer, press };
  }, []);

  useEffect(() => {
    const interactive = !isDisabled && Boolean(onPress || onLongPress);
    builtInGestures.press.isEnabled = interactive;
  }, [builtInGestures, isDisabled, onPress, onLongPress]);

  useEffect(() => {
    return () => {
      builtInGestures.clearLongPressTimer();
      builtInGestures.press.dispose();
    };
  }, [builtInGestures]);

  const combinedGestures = useMemo(() => {
    const list = [
      ...(onPress || onLongPress ? [builtInGestures.press] : []),
      ...(gestureRecognizers ?? []),
    ];
    return list.length > 0 ? list : undefined;
  }, [builtInGestures, gestureRecognizers, onLongPress, onPress]);

  return (
    <ButtonContext.Provider value={ctx}>
      <View
        className={cn(
          buttonVariants({ className, size, variant }),
          disabled && "opacity-50"
        )}
        gestureRecognizers={combinedGestures}
        isUserInteractionEnabled={isDisabled ? false : isUserInteractionEnabled}
        {...props}
      >
        {Children.map(children, (child) => {
          if (typeof child === "string") {
            if (size === "icon" || size === "icon-lg" || size === "icon-sm") {
              // Icon buttons shouldn't render text
              return null;
            }
            return <ButtonText>{child}</ButtonText>;
          }

          return child;
        })}
        {busy ? <ButtonSpinner /> : null}
      </View>
    </ButtonContext.Provider>
  );
};

export const ButtonText = ({
  className,
  iosRenderer = "core-text",
  numberOfLines = 1,
  ...props
}: ButtonChildProps) => {
  const ctx = useButtonContext();

  return (
    <Text
      {...props}
      className={cn(
        buttonTextVariants(ctx),
        ctx.busy && "opacity-0",
        className
      )}
      iosRenderer={iosRenderer}
      lineHeight={undefined}
      numberOfLines={numberOfLines}
    />
  );
};

export const ButtonIcon = ({
  children,
  className,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  const ctx = useButtonContext();

  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error("ButtonIcon expects a single React element as children");
    }
    return null;
  }

  return cloneElement(child as React.ReactElement<{ className?: string }>, {
    ...props,
    className: cn(buttonIconVariants(ctx), ctx.busy && "opacity-0", className),
  });
};

const SPINNER_TOKEN_BY_VARIANT = {
  default: "--color-primary-foreground",
  destructive: "--color-primary-foreground",
  ghost: "--color-accent-foreground",
  link: "--color-primary",
  outline: "--color-foreground",
  secondary: "--color-secondary-foreground",
} as const;

const ButtonSpinner = () => {
  const ctx = useButtonContext();
  const variantKey = ctx.variant ?? "default";
  const token = SPINNER_TOKEN_BY_VARIANT[variantKey];
  const color = useCSSVariable(token) as string | undefined;

  return (
    <View
      className="absolute inset-0 items-center justify-center"
      isUserInteractionEnabled={false}
    >
      <NativeActivityIndicator
        animating
        color={variantKey === "destructive" ? "#ffffff" : color}
        size="small"
      />
    </View>
  );
};

// Styles
export const buttonVariants = cva(
  "flex w-full shrink-0 flex-row items-center justify-center gap-2 rounded-lg",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-12 px-4",
        icon: "size-12",
        "icon-lg": "size-14",
        "icon-sm": "size-8",
        lg: "h-14 px-6",
        sm: "h-8 gap-1 px-3",
      },
      variant: {
        default: "bg-primary",
        destructive: "bg-destructive dark:bg-destructive/60",
        ghost: "bg-background",
        link: "h-auto w-auto p-0",
        outline:
          "border-border bg-background dark:border-input dark:bg-input/30 border",
        secondary: "bg-secondary",
      },
    },
  }
);

export const buttonTextVariants = cva("shrink text-center font-semibold", {
  defaultVariants: {
    size: "default",
    variant: "default",
  },
  variants: {
    size: {
      default: "text-base",
      icon: "",
      "icon-lg": "",
      "icon-sm": "",
      lg: "text-lg",
      sm: "text-sm",
    },
    variant: {
      default: "text-primary-foreground",
      destructive: "text-white",
      ghost: "text-accent-foreground",
      link: "text-primary",
      outline: "text-foreground dark:text-accent-foreground",
      secondary: "text-secondary-foreground",
    },
  },
});

export const buttonIconVariants = cva("", {
  defaultVariants: {
    size: "default",
    variant: "default",
  },
  variants: {
    size: {
      default: "size-5",
      icon: "size-7",
      "icon-lg": "size-8",
      "icon-sm": "size-5",
      lg: "size-6",
      sm: "size-4",
    },
    variant: {
      default: "text-primary-foreground",
      destructive: "text-white",
      ghost: "text-accent-foreground",
      link: "text-primary",
      outline: "text-foreground dark:text-accent-foreground",
      secondary: "text-secondary-foreground",
    },
  },
});
