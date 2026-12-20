import { cva, type VariantProps } from "class-variance-authority";
import { createContext, memo, useContext, useEffect, useMemo } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { cn } from "@/registry/lib/utils";
import { Text } from "@/registry/ui/text";

// Constants
const ANIMATION_DURATION = 320;
const ANIMATION_EASING = Easing.out(Easing.cubic);

// Types
type ProgressContextValue = VariantProps<typeof progressVariants> & {
  value: number;
  max: number;
};

type ProgressProps = React.ComponentProps<typeof View> &
  VariantProps<typeof progressVariants> & {
    value?: number | null;
    max?: number;
  };

// Context
const ProgressContext = createContext<ProgressContextValue | null>(null);

const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("Progress components must be used within Progress");
  }
  return context;
};

export function Progress({
  className,
  children,
  value,
  max = 100,
  variant = "linear",
  ...props
}: ProgressProps) {
  const safeMax = max > 0 ? max : 0;
  const normalizedValue =
    safeMax > 0 ? Math.max(0, Math.min(value ?? 0, safeMax)) : 0;

  const ctx = useMemo(
    () => ({
      max: safeMax,
      value: normalizedValue,
      variant,
    }),
    [safeMax, normalizedValue, variant]
  );

  return (
    <ProgressContext.Provider value={ctx}>
      <View
        accessibilityRole="progressbar"
        accessibilityValue={{
          max: safeMax,
          min: 0,
          now: normalizedValue,
        }}
        className={cn("flex w-full flex-wrap gap-3", className)}
        data-slot="progress"
        {...props}
      >
        {children}
        {variant === "steps" ? (
          <ProgressSteps />
        ) : (
          <ProgressTrack>
            <ProgressIndicator />
          </ProgressTrack>
        )}
      </View>
    </ProgressContext.Provider>
  );
}

function ProgressTrack({
  className,
  ...props
}: React.ComponentProps<typeof View>) {
  return (
    <View
      className={cn(
        progressVariants({ variant: "linear" }),
        "bg-muted relative w-full overflow-hidden rounded-full",
        className
      )}
      data-slot="progress-track"
      style={{ borderCurve: "continuous" }}
      {...props}
    />
  );
}

function ProgressIndicator({
  className,
  ...props
}: React.ComponentProps<typeof Animated.View>) {
  const { max, value } = useProgress();
  const targetProgress = max > 0 ? value / max : 0;
  const fillProgress = useSharedValue(targetProgress);

  useEffect(() => {
    fillProgress.value = withTiming(targetProgress, {
      duration: ANIMATION_DURATION,
      easing: ANIMATION_EASING,
    });
  }, [fillProgress, targetProgress]);

  const fillStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: fillProgress.value }],
    transformOrigin: "left",
  }));

  return (
    <Animated.View
      className={cn("bg-primary h-full w-full", className)}
      data-slot="progress-indicator"
      style={[fillStyle, { borderCurve: "continuous" }]}
      {...props}
    />
  );
}

function ProgressSteps({ className }: { className?: string }) {
  const { max, value } = useProgress();
  const stepCount = Math.max(1, Math.round(max));
  const animatedValue = useSharedValue(value);

  useEffect(() => {
    animatedValue.value = withTiming(value, {
      duration: ANIMATION_DURATION,
      easing: ANIMATION_EASING,
    });
  }, [animatedValue, value]);

  const stepIndices = useMemo(
    () => Array.from({ length: stepCount }, (_, stepIndex) => stepIndex),
    [stepCount]
  );

  return (
    <View
      className={cn(
        progressVariants({ variant: "steps" }),
        "w-full flex-row gap-1",
        className
      )}
      data-slot="progress-track"
    >
      {stepIndices.map((stepIndex) => (
        <ProgressStep
          animatedValue={animatedValue}
          key={stepIndex + 1}
          stepIndex={stepIndex}
        />
      ))}
    </View>
  );
}

const ProgressStep = memo(function ProgressStepBase({
  animatedValue,
  stepIndex,
}: {
  animatedValue: SharedValue<number>;
  stepIndex: number;
}) {
  const fillStyle = useAnimatedStyle(() => {
    const fill = Math.max(0, Math.min(1, animatedValue.value - stepIndex));
    return {
      transform: [{ scaleX: fill }],
      transformOrigin: "left",
    };
  });

  return (
    <View
      className="bg-muted relative h-full flex-1 overflow-hidden rounded-full"
      data-slot="progress-step"
      style={{ borderCurve: "continuous" }}
    >
      <Animated.View
        className="bg-primary h-full w-full"
        data-slot="progress-indicator"
        style={[fillStyle, { borderCurve: "continuous" }]}
      />
    </View>
  );
});

export function ProgressLabel({
  className,
  ...props
}: React.ComponentProps<typeof Text>) {
  return (
    <Text
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  );
}

export function ProgressValue({
  className,
  ...props
}: React.ComponentProps<typeof Text>) {
  const { max, value } = useProgress();
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <Text
      className={cn(
        "text-muted-foreground ml-auto text-sm tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    >
      {percent}%
    </Text>
  );
}

// Styles
export const progressVariants = cva("h-1.5 w-full flex-row gap-1", {
  defaultVariants: {
    variant: "linear",
  },
  variants: {
    variant: {
      linear: "",
      steps: "",
    },
  },
});
