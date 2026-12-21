import {
  NativeTextInput,
  type NativeTextInputRef,
} from "@tetra-ui/nitro-primitives";
import {
  AnimationCurve,
  TapGestureRecognizer,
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
import { Text } from "@/registry/ui/text";

// Types
type OTPInputContextValue = {
  value: string;
  maxLength: number;
  isFocused: boolean;
  disabled: boolean;
  invalid: boolean;
};

export type OTPInputProps = Omit<ViewProps, "children"> & {
  maxLength?: number;
  value?: string;
  defaultValue?: string;
  onChangeText?: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  children?: React.ReactNode;
};

// Context
const OTPInputContext = createContext<OTPInputContextValue | null>(null);

const useOTPInput = () => {
  const ctx = useContext(OTPInputContext);
  if (!ctx) {
    throw new Error("OTPInput components must be used within OTPInput");
  }
  return ctx;
};

// Components
export const OTPInput = ({
  maxLength = 6,
  value: valueProp,
  defaultValue = "",
  onChangeText,
  onComplete,
  disabled = false,
  invalid = false,
  className,
  children,
  ...props
}: OTPInputProps) => {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<NativeTextInputRef | null>(null);
  const disabledRef = useRef(disabled);

  disabledRef.current = disabled;

  const isControlled = valueProp !== undefined;
  const value = (isControlled ? valueProp : internalValue).slice(0, maxLength);

  const handleChangeText = useCallback(
    (raw: string) => {
      const cleaned = raw.replaceAll(/\D/gu, "").slice(0, maxLength);
      if (!isControlled) {
        setInternalValue(cleaned);
      }
      onChangeText?.(cleaned);
      if (cleaned.length === maxLength) {
        onComplete?.(cleaned);
      }
    },
    [isControlled, maxLength, onChangeText, onComplete]
  );

  const tapGesture = useMemo(() => {
    const recognizer = new TapGestureRecognizer();
    recognizer.onTap = () => {
      if (disabledRef.current) {
        return;
      }
      inputRef.current?.focus();
    };
    return recognizer;
  }, []);

  useEffect(() => {
    tapGesture.isEnabled = !disabled;
  }, [disabled, tapGesture]);

  useEffect(() => {
    return () => {
      tapGesture.dispose();
    };
  }, [tapGesture]);

  const ctx = useMemo(
    () => ({
      disabled,
      invalid,
      isFocused,
      maxLength,
      value,
    }),
    [disabled, invalid, isFocused, maxLength, value]
  );

  const defaultSlots = useMemo(() => {
    const positions = Array.from({ length: maxLength }, (_, pos) => pos);
    return positions.map((slotIndex) => (
      <OTPInputSlot index={slotIndex} key={`otp-slot-${slotIndex}`} />
    ));
  }, [maxLength]);

  return (
    <OTPInputContext.Provider value={ctx}>
      <View
        className={cn(
          "relative flex flex-row items-center justify-center gap-2",
          disabled && "opacity-50",
          className
        )}
        gestureRecognizers={[tapGesture]}
        isUserInteractionEnabled={!disabled}
        {...props}
      >
        <NativeTextInput
          disabled={disabled}
          layout={{
            height: 1,
            left: 0,
            position: "absolute",
            top: 0,
            width: 1,
          }}
          onBlur={() => setIsFocused(false)}
          onChangeText={handleChangeText}
          onFocus={() => setIsFocused(true)}
          ref={inputRef}
          style={{ opacity: 0 }}
          value={value}
        />
        {children ?? defaultSlots}
      </View>
    </OTPInputContext.Provider>
  );
};

export const OTPInputGroup = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("flex flex-row items-center gap-2", className)}
      {...props}
    />
  );
};

export const OTPInputSlot = ({
  index,
  className,
  ...props
}: ViewProps & { index: number }) => {
  const { value, isFocused, invalid, maxLength } = useOTPInput();
  const char = value[index];
  const activeIndex = Math.min(value.length, maxLength - 1);
  const isActive = isFocused && index === activeIndex;
  const ringRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  const showRing = isActive || invalid;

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

    const animator = ring.animate(0.12, AnimationCurve.EaseInOut, () => {
      ring.opacity = targetOpacity;
    });
    animator.startAnimation();
  }, [showRing]);

  return (
    <View
      className={cn(
        "bg-card border-input relative flex h-12 w-11 items-center justify-center rounded-lg border",
        className
      )}
      {...props}
    >
      {char ? (
        <Text
          className="text-foreground text-lg font-semibold"
          iosRenderer="core-text"
          lineHeight={undefined}
          numberOfLines={1}
        >
          {char}
        </Text>
      ) : null}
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

export const OTPInputSeparator = ({ className, ...props }: ViewProps) => {
  return (
    <View
      className={cn("bg-border h-0.5 w-2 rounded-full", className)}
      {...props}
    />
  );
};
