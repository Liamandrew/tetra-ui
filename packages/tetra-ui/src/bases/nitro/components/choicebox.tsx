import {
  AnimationCurve,
  GestureRecognizerState,
  LongPressGestureRecognizer,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/registry/lib/utils";
import { Checkbox } from "@/registry/ui/checkbox";
import { inputSurfaceVariants } from "@/registry/ui/input";
import { Radio } from "@/registry/ui/radio";
import { Stack, type StackProps } from "@/registry/ui/stack";
import { Text, type TextProps } from "@/registry/ui/text";

// Types
type ChoiceboxType = "single" | "multiple";

type ChoiceboxRootContextValue = {
  type: ChoiceboxType;
  disabled?: boolean;
  indicator: boolean;
  invalid?: boolean;
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
};

type ChoiceboxItemContextValue = {
  value: string;
  selected: boolean;
  disabled?: boolean;
};

export type ChoiceboxProps = {
  type?: ChoiceboxType;
  clearable?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[] | undefined) => void;
  disabled?: boolean;
  invalid?: boolean;
  direction?: StackProps["direction"];
  indicator?: boolean;
  className?: string;
  children: React.ReactNode;
};

export type ChoiceboxItemProps = Omit<ViewProps, "children"> & {
  value: string;
  disabled?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
};

export type ChoiceboxItemHeaderProps = ViewProps;
export type ChoiceboxItemTitleProps = TextProps;
export type ChoiceboxItemDescriptionProps = TextProps;

// Context
const ChoiceboxRootContext = createContext<ChoiceboxRootContextValue | null>(
  null
);
const ChoiceboxItemContext = createContext<ChoiceboxItemContextValue | null>(
  null
);

const useChoiceboxRoot = () => {
  const context = useContext(ChoiceboxRootContext);
  if (!context) {
    throw new Error("Choicebox components must be used within a Choicebox");
  }
  return context;
};

const useChoiceboxItem = () => {
  const context = useContext(ChoiceboxItemContext);
  if (!context) {
    throw new Error(
      "ChoiceboxItem subcomponents must be used within a ChoiceboxItem"
    );
  }
  return context;
};

// Components
export const Choicebox = ({
  type = "single",
  clearable = false,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled,
  invalid,
  direction = "column",
  indicator = true,
  className,
  children,
}: ChoiceboxProps) => {
  const isControlled = valueProp !== undefined;

  const [internalSingle, setInternalSingle] = useState<string | undefined>(
    typeof defaultValue === "string" ? defaultValue : undefined
  );
  const [internalMultiple, setInternalMultiple] = useState<string[]>(
    Array.isArray(defaultValue) ? defaultValue : []
  );

  const singleValue = isControlled
    ? typeof valueProp === "string"
      ? valueProp
      : undefined
    : internalSingle;

  const multipleValues = useMemo(() => {
    if (type !== "multiple") {
      return new Set<string>();
    }
    if (isControlled) {
      return new Set(Array.isArray(valueProp) ? valueProp : []);
    }
    return new Set(internalMultiple);
  }, [type, isControlled, valueProp, internalMultiple]);

  const isSelected = useCallback(
    (itemValue: string) => {
      if (type === "multiple") {
        return multipleValues.has(itemValue);
      }
      return singleValue === itemValue;
    },
    [type, singleValue, multipleValues]
  );

  const toggle = useCallback(
    (itemValue: string) => {
      if (disabled) {
        return;
      }

      if (type === "multiple") {
        const next = new Set(multipleValues);
        if (next.has(itemValue)) {
          next.delete(itemValue);
        } else {
          next.add(itemValue);
        }
        const nextArr = [...next];
        if (!isControlled) {
          setInternalMultiple(nextArr);
        }
        onValueChange?.(nextArr);
        return;
      }

      const nextValue =
        singleValue === itemValue
          ? clearable
            ? undefined
            : itemValue
          : itemValue;
      if (!isControlled) {
        setInternalSingle(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [
      clearable,
      disabled,
      isControlled,
      multipleValues,
      onValueChange,
      singleValue,
      type,
    ]
  );

  const ctx = useMemo(
    () => ({
      disabled,
      indicator,
      invalid,
      isSelected,
      toggle,
      type,
    }),
    [disabled, indicator, invalid, isSelected, toggle, type]
  );

  return (
    <ChoiceboxRootContext.Provider value={ctx}>
      <Stack className={className} direction={direction} gap="sm">
        {children}
      </Stack>
    </ChoiceboxRootContext.Provider>
  );
};

export const ChoiceboxItem = ({
  value,
  disabled: itemDisabled,
  onPress,
  className,
  children,
  gestureRecognizers,
  isUserInteractionEnabled,
  ...props
}: ChoiceboxItemProps) => {
  const root = useChoiceboxRoot();
  const selected = root.isSelected(value);
  const disabled = Boolean(root.disabled || itemDisabled);
  const ringRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  const onPressRef = useRef(onPress);
  const toggleRef = useRef(root.toggle);
  const valueRef = useRef(value);
  const disabledRef = useRef(disabled);

  onPressRef.current = onPress;
  toggleRef.current = root.toggle;
  valueRef.current = value;
  disabledRef.current = disabled;

  const showRing = selected || Boolean(root.invalid);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) {
      return;
    }

    const targetOpacity = showRing ? 1 : 0;
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      ring.opacity = targetOpacity;
      return;
    }

    const animator = ring.animate(0.14, AnimationCurve.EaseInOut, () => {
      ring.opacity = targetOpacity;
    });
    animator.startAnimation();
  }, [showRing]);

  const pressGesture = useMemo(() => {
    const animatePress = (
      view: Parameters<
        NonNullable<LongPressGestureRecognizer["onLongPress"]>
      >[1],
      pressed: boolean
    ) => {
      const animator = view.animate(
        pressed ? 0.06 : 0.14,
        AnimationCurve.EaseOut,
        () => {
          view.opacity = pressed ? 0.78 : 1;
        }
      );
      animator.startAnimation();
    };

    const recognizer = new LongPressGestureRecognizer();
    recognizer.minimumPressDuration = 0;
    recognizer.allowableMovement = 14;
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
          toggleRef.current(valueRef.current);
          onPressRef.current?.();
        }
      }
    };
    return recognizer;
  }, []);

  useEffect(() => {
    pressGesture.isEnabled = !disabled;
  }, [disabled, pressGesture]);

  useEffect(() => {
    return () => {
      pressGesture.dispose();
    };
  }, [pressGesture]);

  const combinedGestures = useMemo(
    () => [pressGesture, ...(gestureRecognizers ?? [])],
    [gestureRecognizers, pressGesture]
  );

  const itemCtx = useMemo(
    () => ({ disabled, selected, value }),
    [disabled, selected, value]
  );

  return (
    <ChoiceboxItemContext.Provider value={itemCtx}>
      <View
        className={cn(
          inputSurfaceVariants({ disabled }),
          "border-input items-center justify-between gap-3 border p-4",
          className
        )}
        gestureRecognizers={combinedGestures}
        isUserInteractionEnabled={disabled ? false : isUserInteractionEnabled}
        {...props}
      >
        <View className="min-w-0 flex-1 flex-col gap-1">{children}</View>
        {root.indicator ? (
          root.type === "multiple" ? (
            <Checkbox checked={selected} invalid={root.invalid} />
          ) : (
            <Radio checked={selected} invalid={root.invalid} />
          )
        ) : null}
        <View
          className={cn(
            "absolute inset-0 rounded-lg border-2",
            root.invalid ? "border-destructive" : "border-primary"
          )}
          isUserInteractionEnabled={false}
          ref={ringRef}
        />
      </View>
    </ChoiceboxItemContext.Provider>
  );
};

export const ChoiceboxItemHeader = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("flex flex-row items-center gap-2", className)}
      {...props}
    />
  );
};

export const ChoiceboxItemTitle = ({ className, ...props }: TextProps) => {
  const { selected } = useChoiceboxItem();
  return (
    <Text
      className={cn(
        "text-foreground text-base font-medium",
        selected && "font-semibold",
        className
      )}
      {...props}
    />
  );
};

export const ChoiceboxItemDescription = ({
  className,
  ...props
}: TextProps) => {
  return (
    <Text
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
};
