import { cva } from "class-variance-authority";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type BlurEvent,
  type FocusEvent,
  Keyboard,
  Platform,
  Pressable,
  type TextInput as RNTextInput,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  FadeIn,
  FadeOut,
  FlipInXDown,
  FlipOutXDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { cn } from "@/registry/lib/utils";
import { Input } from "@/registry/ui/input";
import { Text } from "@/registry/ui/text";

// Constants
const CARET_ANIMATION_DURATION = 500;
const SLOT_VALUE_ENTER_DURATION = 250;
const SLOT_VALUE_EXIT_DURATION = 100;
// UIKit skips hit-testing views with alpha <= 0.01, so keep the overlaid
// TextInput just above that threshold while rendering text/caret transparent.
const OVERLAY_INPUT_OPACITY = 0.02;

export const REGEXP_ONLY_DIGITS = "^\\d+$";
export const REGEXP_ONLY_CHARS = "^[a-zA-Z]+$";
export const REGEXP_ONLY_DIGITS_AND_CHARS = "^[a-zA-Z0-9]+$";

const AnimatedText = Animated.createAnimatedComponent(Text);

// Types
type SlotData = {
  char: string | null;
  index: number;
  isActive: boolean;
  isCaretVisible: boolean;
  placeholderChar: string | null;
};

type OTPInputContextValue = {
  disabled?: boolean;
  focus: () => void;
  inputRef: React.RefObject<React.ComponentRef<typeof RNTextInput> | null>;
  invalid?: boolean;
  isFocused: boolean;
  maxLength: number;
  onSlotPress: (index: number) => void;
  secureTextEntry?: boolean;
  slots: SlotData[];
  value: string;
};

type OTPInputSlotContextValue = {
  isActive: boolean;
  isCaretVisible: boolean;
  slot: SlotData;
};

export type OTPInputRef = {
  blur: () => void;
  clear: () => void;
  focus: () => void;
  setValue: (value: string) => void;
};

export type OTPInputProps = {
  autoFocus?: boolean;
  children?: React.ReactNode;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  inputMode?: React.ComponentProps<typeof RNTextInput>["inputMode"];
  invalid?: boolean;
  maxLength: number;
  onBlur?: (e: BlurEvent) => void;
  onComplete?: (value: string) => void;
  onFocus?: (e: FocusEvent) => void;
  onValueChange?: (value: string) => void;
  pasteTransformer?: (pasted: string) => string;
  pattern?: string;
  placeholder?: string;
  ref?: React.RefObject<OTPInputRef | null>;
  secureTextEntry?: boolean;
  value?: string;
};

export type OTPInputGroupProps = React.ComponentProps<typeof View>;

export type OTPInputSlotProps = React.ComponentProps<typeof Pressable> & {
  index: number;
  children?: React.ReactNode;
};

export type OTPInputSeparatorProps = React.ComponentProps<typeof View>;

export type OTPInputSlotPlaceholderProps = React.ComponentProps<typeof Text> & {
  children?: string;
};

export type OTPInputSlotValueProps = React.ComponentProps<typeof Text> & {
  children?: string;
};

export type OTPInputSlotCaretProps = React.ComponentProps<typeof Animated.View>;

// Utils
const NUMERIC_INPUT_MODES = new Set<
  React.ComponentProps<typeof RNTextInput>["inputMode"]
>(["numeric", "decimal", "tel"]);

const extractByCharClass = (
  pasted: string,
  charClass: string,
  maxLength: number
): string => {
  const exactRegex = new RegExp(
    `(?<!${charClass})${charClass}{${maxLength}}(?!${charClass})`,
    "u"
  );
  const match = pasted.match(exactRegex);

  if (match) {
    return match[0];
  }

  const stripRegex = new RegExp(`[^${charClass.slice(1, -1)}]`, "gu");
  return pasted.replace(stripRegex, "").slice(0, maxLength);
};

const createDefaultPasteTransformer = (
  maxLength: number,
  pattern?: string,
  inputMode?: React.ComponentProps<typeof RNTextInput>["inputMode"],
  regexp?: RegExp | null
) => {
  if (
    pattern === REGEXP_ONLY_DIGITS ||
    (!pattern && NUMERIC_INPUT_MODES.has(inputMode))
  ) {
    return (pasted: string): string =>
      extractByCharClass(pasted, "[0-9]", maxLength);
  }

  if (pattern === REGEXP_ONLY_CHARS) {
    return (pasted: string): string =>
      extractByCharClass(pasted, "[a-zA-Z]", maxLength);
  }

  if (pattern === REGEXP_ONLY_DIGITS_AND_CHARS) {
    return (pasted: string): string =>
      extractByCharClass(pasted, "[a-zA-Z0-9]", maxLength);
  }

  if (regexp) {
    return (pasted: string): string => {
      const trimmed = pasted.trim();
      const candidate = trimmed.slice(0, maxLength);
      if (candidate.length > 0 && regexp.test(candidate)) {
        return candidate;
      }

      return Array.from(trimmed)
        .filter((char) => regexp.test(char))
        .join("")
        .slice(0, maxLength);
    };
  }

  return (pasted: string): string => pasted.trim().slice(0, maxLength);
};

// Context
const OTPInputContext = createContext<OTPInputContextValue | null>(null);
const OTPInputSlotContext = createContext<OTPInputSlotContextValue | null>(
  null
);

const useOTPInput = () => {
  const context = useContext(OTPInputContext);

  if (!context) {
    throw new Error("useOTPInput must be used within an OTPInput component");
  }

  return context;
};

const useOTPInputSlot = () => {
  const context = useContext(OTPInputSlotContext);

  if (!context) {
    throw new Error(
      "useOTPInputSlot must be used within an OTPInputSlot component"
    );
  }

  return context;
};

// Components
export const OTPInput = ({
  autoFocus,
  maxLength,
  value: valueProp,
  defaultValue,
  onValueChange,
  onComplete,
  disabled,
  invalid,
  pasteTransformer,
  pattern,
  inputMode = "numeric",
  placeholder,
  secureTextEntry,
  onFocus: onFocusProp,
  onBlur: onBlurProp,
  className,
  children,
  ref,
}: OTPInputProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<React.ComponentRef<typeof RNTextInput>>(null);

  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : internalValue;

  const setValue = useCallback(
    (nextValue: string) => {
      if (!isControlled) {
        setInternalValue(nextValue);
      }

      onValueChange?.(nextValue);
    },
    [isControlled, onValueChange]
  );

  const regexp = useMemo(() => {
    if (!pattern) {
      return null;
    }

    return new RegExp(pattern, "u");
  }, [pattern]);

  const pasteTransformFn = useMemo(
    () =>
      pasteTransformer ??
      createDefaultPasteTransformer(maxLength, pattern, inputMode, regexp),
    [inputMode, maxLength, pasteTransformer, pattern, regexp]
  );

  const onChangeText = useCallback(
    (text: string) => {
      const isPaste = text.length > value.length + 1;
      const transformedText = isPaste ? pasteTransformFn(text) : text;
      const newValue = transformedText.slice(0, maxLength);

      if (newValue.length > 0 && regexp && !regexp.test(newValue)) {
        return;
      }

      setValue(newValue);

      if (newValue.length === maxLength) {
        onComplete?.(newValue);
      }
    },
    [maxLength, onComplete, pasteTransformFn, regexp, setValue, value.length]
  );

  const onFocus = useCallback(
    (e: FocusEvent) => {
      setIsFocused(true);
      onFocusProp?.(e);
    },
    [onFocusProp]
  );

  const onBlur = useCallback(
    (e: BlurEvent) => {
      setIsFocused(false);
      onBlurProp?.(e);
    },
    [onBlurProp]
  );

  const focus = useCallback(() => {
    if (disabled) {
      return;
    }

    if (inputRef.current?.isFocused()) {
      inputRef.current.blur();
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
      return;
    }

    inputRef.current?.focus();
  }, [disabled]);

  useEffect(() => {
    if (Platform.OS !== "android") {
      return;
    }

    const subscription = Keyboard.addListener("keyboardDidHide", () => {
      if (inputRef.current?.isFocused()) {
        inputRef.current.blur();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const blur = useCallback(() => {
    inputRef.current?.blur();
  }, []);

  const clear = useCallback(() => {
    inputRef.current?.clear();
    setValue("");
  }, [setValue]);

  useImperativeHandle(
    ref,
    () => ({
      blur,
      clear,
      focus,
      setValue: onChangeText,
    }),
    [blur, clear, focus, onChangeText]
  );

  const slots = useMemo<SlotData[]>(() => {
    const activeIndex =
      maxLength > 0 ? Math.min(value.length, maxLength - 1) : -1;

    return Array.from({ length: maxLength }, (_, slotIdx) => {
      const char = value[slotIdx] ?? null;
      const isActive = isFocused && slotIdx === activeIndex;
      const placeholderChar =
        isActive || char !== null ? null : (placeholder?.[slotIdx] ?? null);

      return {
        char,
        index: slotIdx,
        isActive,
        isCaretVisible: isActive && char === null,
        placeholderChar,
      };
    });
  }, [isFocused, maxLength, placeholder, value]);

  const onSlotPress = useCallback(
    (_index: number) => {
      focus();
    },
    [focus]
  );

  const contextValue = useMemo<OTPInputContextValue>(
    () => ({
      disabled,
      focus,
      inputRef,
      invalid,
      isFocused,
      maxLength,
      onSlotPress,
      secureTextEntry,
      slots,
      value,
    }),
    [
      disabled,
      focus,
      invalid,
      isFocused,
      maxLength,
      onSlotPress,
      secureTextEntry,
      slots,
      value,
    ]
  );

  return (
    <OTPInputContext.Provider value={contextValue}>
      <Pressable
        accessibilityRole="none"
        className={cn("relative flex-row items-center gap-2", className)}
        disabled={disabled}
        onPress={focus}
      >
        {children}
        <Input
          autoComplete={secureTextEntry ? "off" : "one-time-code"}
          autoFocus={autoFocus}
          caretHidden
          className="absolute inset-0 z-10 h-full w-full bg-transparent text-transparent"
          disabled={disabled}
          inputMode={inputMode}
          onBlur={onBlur}
          onChangeText={onChangeText}
          onFocus={onFocus}
          pointerEvents={disabled ? "none" : "auto"}
          ref={inputRef}
          secureTextEntry={secureTextEntry}
          selectionColor="transparent"
          style={{ opacity: OVERLAY_INPUT_OPACITY }}
          textContentType={secureTextEntry ? "password" : "oneTimeCode"}
          underlineColorAndroid="transparent"
          value={value}
        />
      </Pressable>
    </OTPInputContext.Provider>
  );
};

export const OTPInputGroup = ({ className, ...props }: OTPInputGroupProps) => (
  <View className={cn("flex-row items-center gap-2", className)} {...props} />
);

export const OTPInputSlot = ({
  index,
  children,
  className,
  disabled: disabledProp,
  ...props
}: OTPInputSlotProps) => {
  const { slots, disabled, invalid, onSlotPress } = useOTPInput();
  const slot = slots[index];
  const isDisabled = disabledProp ?? disabled;

  const slotContextValue = useMemo<OTPInputSlotContextValue | null>(() => {
    if (!slot) {
      return null;
    }

    return {
      isActive: slot.isActive,
      isCaretVisible: slot.isCaretVisible,
      slot,
    };
  }, [slot]);

  const handlePress = useCallback(() => {
    onSlotPress(index);
  }, [index, onSlotPress]);

  if (!(slot && slotContextValue)) {
    if (__DEV__) {
      throw new Error(
        `OTPInputSlot index ${index} is out of range. Must be between 0 and ${slots.length - 1}.`
      );
    }

    return null;
  }

  return (
    <OTPInputSlotContext.Provider value={slotContextValue}>
      <Pressable
        accessibilityRole="none"
        className={cn(
          otpInputSlotVariants({
            disabled: isDisabled,
            invalid,
            isActive: slot.isActive,
          }),
          className
        )}
        disabled={isDisabled}
        onPress={handlePress}
        {...props}
      >
        {children ?? (
          <>
            <OTPInputSlotPlaceholder />
            <OTPInputSlotValue />
            <OTPInputSlotCaret />
          </>
        )}
      </Pressable>
    </OTPInputSlotContext.Provider>
  );
};

export const OTPInputSlotPlaceholder = ({
  children,
  className,
  ...props
}: OTPInputSlotPlaceholderProps) => {
  const { slot, isActive } = useOTPInputSlot();
  const displayChar = children ?? slot.placeholderChar ?? "";

  if (slot.char || isActive || !displayChar) {
    return null;
  }

  return (
    <Text
      className={cn("text-muted-foreground/50 text-lg font-medium", className)}
      {...props}
    >
      {displayChar}
    </Text>
  );
};

export const OTPInputSlotValue = ({
  children,
  className,
  ...props
}: OTPInputSlotValueProps) => {
  const { slot } = useOTPInputSlot();
  const { secureTextEntry } = useOTPInput();
  const displayChar =
    children ?? (secureTextEntry && slot.char ? "•" : slot.char) ?? "";

  if (!displayChar) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeIn.duration(SLOT_VALUE_ENTER_DURATION)}
      exiting={FadeOut.duration(SLOT_VALUE_EXIT_DURATION)}
    >
      <AnimatedText
        className={cn("text-lg font-medium", className)}
        entering={FlipInXDown.duration(SLOT_VALUE_ENTER_DURATION)}
        exiting={FlipOutXDown.duration(SLOT_VALUE_ENTER_DURATION)}
        {...props}
      >
        {displayChar}
      </AnimatedText>
    </Animated.View>
  );
};

const OTPInputBlinkingCaret = ({
  className,
  ...props
}: OTPInputSlotCaretProps) => {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0, { duration: CARET_ANIMATION_DURATION }),
      -1,
      true
    );

    return () => {
      cancelAnimation(opacity);
    };
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      className={cn(
        "bg-muted-foreground absolute h-4 w-0.5 rounded-full",
        className
      )}
      pointerEvents="none"
      style={animatedStyle}
      {...props}
    />
  );
};

export const OTPInputSlotCaret = ({
  className,
  ...props
}: OTPInputSlotCaretProps) => {
  const { isCaretVisible } = useOTPInputSlot();

  if (!isCaretVisible) {
    return null;
  }

  return <OTPInputBlinkingCaret className={className} {...props} />;
};

export const OTPInputSeparator = ({
  className,
  ...props
}: OTPInputSeparatorProps) => {
  useOTPInput();

  return (
    <View
      className={cn("bg-input h-0.5 w-2 rounded-full", className)}
      {...props}
    />
  );
};

// Styles
const otpInputSlotVariants = cva(
  "bg-background relative h-12 w-11 items-center justify-center overflow-hidden rounded-lg border",
  {
    defaultVariants: {
      disabled: false,
      invalid: false,
      isActive: false,
    },
    variants: {
      disabled: {
        false: "",
        true: "pointer-events-none opacity-50",
      },
      invalid: {
        false: "",
        true: "border-destructive",
      },
      isActive: {
        false: "border-input",
        true: "border-ring border-2",
      },
    },
  }
);
