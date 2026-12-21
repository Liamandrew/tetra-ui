import {
  NativeTextInput,
  type NativeTextInputProps,
  type NativeTextInputRef,
} from "@tetra-ui/nitro-primitives";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AnimationCurve,
  GestureRecognizerState,
  LongPressGestureRecognizer,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useCSSVariable } from "uniwind";
import { cn } from "@/registry/lib/utils";
import {
  Button,
  ButtonIcon,
  type ButtonProps,
  ButtonText,
} from "@/registry/ui/button";

// Types
type InternalInputAddonButtonContextType = VariantProps<
  typeof inputAddonButtonVariants
> &
  Pick<ButtonProps, "variant">;

export type InputProps = NativeTextInputProps;

export type InputGroupProps = ViewProps & {
  disabled?: boolean;
  invalid?: boolean;
  focused?: boolean;
  onPress?: () => void;
};

export type InputAddonProps = ViewProps &
  VariantProps<typeof inputAddonVariants> & {
    children: React.ReactNode;
  };

export type InputAddonChild =
  | React.ReactElement<InputAddonProps>
  | null
  | false;
export type InputAddonChildren = InputAddonChild | InputAddonChild[];

type InputAddonIconProps = {
  children: React.ReactNode;
  className?: string;
};

type InputAddonButtonProps = Omit<ButtonProps, "size"> &
  VariantProps<typeof inputAddonButtonVariants>;

// Context
const InputAddonButtonContext =
  createContext<InternalInputAddonButtonContextType | null>(null);

const useInputAddonButtonContext = () => {
  const context = useContext(InputAddonButtonContext);
  if (!context) {
    throw new Error(
      "useInputAddonButtonContext must be used within an InputAddonButton component"
    );
  }
  return context;
};

// Components
export const Input = ({
  textColor,
  placeholderColor,
  fontSize = 16,
  layout,
  ...props
}: InputProps) => {
  const [foregroundColor, mutedForegroundColor] = useCSSVariable([
    "--color-foreground",
    "--color-muted-foreground",
  ]) as [string | undefined, string | undefined];

  return (
    <NativeTextInput
      fontSize={fontSize}
      layout={{
        flexGrow: 1,
        flexShrink: 1,
        height: "100%",
        ...layout,
      }}
      placeholderColor={placeholderColor ?? mutedForegroundColor}
      textColor={textColor ?? foregroundColor}
      {...props}
    />
  );
};

export const InputGroup = ({
  children,
  disabled,
  invalid,
  focused,
  onPress,
  className,
  gestureRecognizers,
  isUserInteractionEnabled,
  ...props
}: InputGroupProps) => {
  const onPressRef = useRef(onPress);
  const disabledRef = useRef(disabled);
  const focusedRef = useRef(focused);
  const ringRef = useRef<ViewRef | null>(null);
  const pressedFillRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  onPressRef.current = onPress;
  disabledRef.current = disabled;
  focusedRef.current = focused;

  const showRing = Boolean(invalid || focused);
  const isPressable = Boolean(onPress);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) {
      return;
    }

    const targetOpacity = showRing ? 1 : 0;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      ring.opacity = targetOpacity;
      if (pressedFillRef.current) {
        pressedFillRef.current.opacity = 0;
      }
      return;
    }

    const animator = ring.animate(0.12, AnimationCurve.EaseInOut, () => {
      ring.opacity = targetOpacity;
    });
    animator.startAnimation();
  }, [showRing]);

  useEffect(() => {
    if ((!isPressable || disabled || focused) && pressedFillRef.current) {
      pressedFillRef.current.opacity = 0;
    }
  }, [disabled, focused, isPressable]);

  const pressGesture = useMemo(() => {
    const animateFill = (pressed: boolean) => {
      const fill = pressedFillRef.current;
      if (!fill) {
        return;
      }
      const animator = fill.animate(
        pressed ? 0.06 : 0.14,
        AnimationCurve.EaseOut,
        () => {
          fill.opacity = pressed ? 1 : 0;
        }
      );
      animator.startAnimation();
    };

    const recognizer = new LongPressGestureRecognizer();
    recognizer.minimumPressDuration = 0;
    recognizer.allowableMovement = 14;
    recognizer.onLongPress = ({ state }) => {
      if (disabledRef.current) {
        return;
      }
      if (state === GestureRecognizerState.Began) {
        if (!focusedRef.current) {
          animateFill(true);
        }
      } else if (
        state === GestureRecognizerState.Ended ||
        state === GestureRecognizerState.Cancelled ||
        state === GestureRecognizerState.Failed
      ) {
        animateFill(false);
        if (state === GestureRecognizerState.Ended) {
          onPressRef.current?.();
        }
      }
    };
    return recognizer;
  }, []);

  useEffect(() => {
    pressGesture.isEnabled = !disabled && isPressable;
  }, [disabled, isPressable, pressGesture]);

  useEffect(() => {
    return () => {
      pressGesture.dispose();
    };
  }, [pressGesture]);

  const combinedGestures = useMemo(() => {
    const list = [
      ...(isPressable ? [pressGesture] : []),
      ...(gestureRecognizers ?? []),
    ];
    return list.length > 0 ? list : undefined;
  }, [gestureRecognizers, isPressable, pressGesture]);

  return (
    <View
      {...props}
      className={cn(
        inputSurfaceVariants({ disabled }),
        "border-input items-center gap-2 overflow-hidden border px-3 py-2",
        className
      )}
      gestureRecognizers={combinedGestures}
      isUserInteractionEnabled={disabled ? false : isUserInteractionEnabled}
    >
      {isPressable ? (
        <View
          className="bg-accent/90 dark:bg-accent/50 absolute inset-0 rounded-lg"
          isUserInteractionEnabled={false}
          ref={pressedFillRef}
          style={{ opacity: 0 }}
        />
      ) : null}
      {children}
      <View
        className={cn(
          "absolute inset-0 rounded-lg border-2",
          invalid ? "border-destructive" : "border-ring"
        )}
        isUserInteractionEnabled={false}
        ref={ringRef}
      />
    </View>
  );
};

export const InputAddon = ({ align, className, ...props }: InputAddonProps) => {
  return (
    <View className={cn(inputAddonVariants({ align }), className)} {...props} />
  );
};

export const InputAddonIcon = ({
  children,
  className,
  ...props
}: InputAddonIconProps): React.ReactElement | null => {
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error(
        "InputAddonIcon expects a single React element as children"
      );
    }
    return null;
  }

  return cloneElement(child as React.ReactElement<{ className?: string }>, {
    ...props,
    className: cn("text-muted-foreground size-5", className),
  });
};

export const InputAddonButton = ({
  className,
  variant = "ghost",
  size = "sm",
  disabled,
  busy,
  ...props
}: InputAddonButtonProps) => {
  const ctx = useMemo(() => ({ size, variant }), [size, variant]);
  return (
    <InputAddonButtonContext.Provider value={ctx}>
      <Button
        {...props}
        busy={busy}
        className={cn(inputAddonButtonVariants({ size }), className)}
        disabled={disabled}
        size={size}
        variant={variant}
      />
    </InputAddonButtonContext.Provider>
  );
};

export const InputAddonButtonText = (
  props: React.ComponentProps<typeof ButtonText>
) => {
  const ctx = useInputAddonButtonContext();
  return (
    <ButtonText
      {...props}
      className={cn(inputAddonButtonTextVariants(ctx), props.className)}
    />
  );
};

export const InputAddonButtonIcon = (
  props: React.ComponentProps<typeof ButtonIcon>
) => {
  const ctx = useInputAddonButtonContext();

  return (
    <ButtonIcon
      {...props}
      className={cn(inputAddonButtonIconVariants(ctx), props.className)}
    />
  );
};

// Hooks
export const useInputFocusState = ({
  onFocus,
  onBlur,
}: {
  onFocus?: () => void;
  onBlur?: () => void;
} = {}): {
  handleBlur: () => void;
  handleFocus: () => void;
  handlePress: () => void;
  internalRef: React.RefObject<NativeTextInputRef | null>;
  isFocused: boolean;
} => {
  const [isFocused, setIsFocused] = useState(false);
  const internalRef = useRef<NativeTextInputRef | null>(null);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    onFocus?.();
  }, [onFocus]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    onBlur?.();
  }, [onBlur]);

  const handlePress = useCallback(() => {
    internalRef.current?.focus();
  }, []);

  return {
    handleBlur,
    handleFocus,
    handlePress,
    internalRef,
    isFocused,
  };
};

export const useInputAddons = (
  children?: InputAddonChildren | React.ReactElement | null
) => {
  const startAddons: InputAddonChild[] = [];
  const endAddons: InputAddonChild[] = [];

  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === InputAddon) {
      const typedChild = child as InputAddonChild;

      if (typedChild) {
        if (
          typeof typedChild.props.align === "undefined" ||
          typedChild.props.align === "inline-start"
        ) {
          startAddons.push(typedChild);
        } else {
          endAddons.push(typedChild);
        }
      }
    }
  });

  return {
    endAddons,
    groupClassName: cn(
      startAddons.length && "pl-0",
      endAddons.length && "pr-0"
    ),
    startAddons,
  };
};

// Styles
export const inputSurfaceVariants = cva(
  "bg-card relative flex min-h-12 w-full flex-row rounded-lg",
  {
    variants: {
      disabled: {
        true: "opacity-50",
      },
    },
  }
);

const inputAddonVariants = cva("flex items-center justify-center", {
  defaultVariants: {
    align: "inline-start",
  },
  variants: {
    align: {
      "inline-end": "pr-3",
      "inline-start": "pl-3",
    },
  },
});

const inputAddonButtonVariants = cva("w-fit gap-1", {
  defaultVariants: {
    size: "sm",
  },
  variants: {
    size: { icon: "size-7", sm: "h-8 px-2" },
  },
});

const inputAddonButtonTextVariants = cva("text-sm", {
  defaultVariants: {
    variant: "default",
  },
  variants: {
    variant: {
      default: "text-primary-foreground",
      destructive: "text-white",
      ghost: "text-muted-foreground",
      link: "text-muted-foreground",
      outline: "text-muted-foreground",
      secondary: "text-secondary-foreground",
    },
  },
});

const inputAddonButtonIconVariants = cva("", {
  defaultVariants: {
    size: "sm",
  },
  variants: {
    size: {
      icon: "size-5",
      sm: "size-4",
    },
    variant: {
      default: "text-primary-foreground",
      destructive: "text-white",
      ghost: "text-muted-foreground",
      link: "text-muted-foreground",
      outline: "text-muted-foreground",
      secondary: "text-secondary-foreground",
    },
  },
});
