import { cva, type VariantProps } from "class-variance-authority";
import { createContext, memo, useContext, useEffect, useMemo } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { useCSSVariable, withUniwind } from "uniwind";
import { cn } from "@/registry/lib/utils";
import { Text } from "@/registry/ui/text";

// Constants
const ANIMATION_DURATION = 320;
const ANIMATION_EASING = Easing.out(Easing.cubic);
const DEFAULT_RING_SIZE = 120;
const DEFAULT_RING_STROKE_WIDTH = 10;

// Types
type ProgressContextValue = VariantProps<typeof progressVariants> & {
  value: number;
  max: number;
};

export type ProgressProps = React.ComponentProps<typeof View> &
  VariantProps<typeof progressVariants> & {
    value?: number | null;
    max?: number;
    /** Diameter of the ring variant in points. */
    size?: number;
    /** Thickness of the ring variant in points. */
    strokeWidth?: number;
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

// Hooks
const useAnimatedFill = () => {
  const { max, value } = useProgress();
  const targetProgress = max > 0 ? value / max : 0;
  const fillProgress = useSharedValue(targetProgress);

  useEffect(() => {
    fillProgress.value = withTiming(targetProgress, {
      duration: ANIMATION_DURATION,
      easing: ANIMATION_EASING,
    });
  }, [fillProgress, targetProgress]);

  return fillProgress;
};

// Components
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const StyledCircle = withUniwind(Circle, {
  stroke: { fromClassName: "className", styleProperty: "color" },
});

export function Progress({
  className,
  children,
  value,
  max = 100,
  size: diameter = DEFAULT_RING_SIZE,
  strokeWidth: thickness = DEFAULT_RING_STROKE_WIDTH,
  style,
  variant = "linear",
  ...props
}: ProgressProps) {
  const isRing = variant === "ring";
  const safeMax = Number.isFinite(max) && max > 0 ? max : 0;
  const normalizedValue =
    typeof value === "number" && Number.isFinite(value)
      ? Math.max(0, Math.min(value, safeMax))
      : 0;
  const size =
    Number.isFinite(diameter) && diameter > 0 ? diameter : DEFAULT_RING_SIZE;
  const strokeWidth = Math.min(
    Number.isFinite(thickness) && thickness > 0
      ? thickness
      : DEFAULT_RING_STROKE_WIDTH,
    size / 2
  );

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
        accessible={isRing || !!props.accessibilityLabel || !children}
        className={cn(
          isRing
            ? progressVariants({ variant: "ring" })
            : "flex w-full flex-wrap gap-3",
          className
        )}
        data-slot="progress"
        style={[isRing && { height: size, width: size }, style]}
        {...props}
      >
        {isRing ? <ProgressRing size={size} strokeWidth={strokeWidth} /> : null}
        {children}
        {variant === "steps" ? <ProgressSteps /> : null}
        {variant === "steps" || isRing ? null : (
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
        "bg-border dark:bg-primary/20 relative w-full overflow-hidden rounded-full",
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
  const fillProgress = useAnimatedFill();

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
      className={cn(progressVariants({ variant: "steps" }), className)}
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
      className="bg-border dark:bg-primary/20 relative h-full flex-1 overflow-hidden rounded-full"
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

function ProgressRing({
  size,
  strokeWidth,
}: {
  size: number;
  strokeWidth: number;
}) {
  const primaryColor = useCSSVariable("--color-primary") as string;
  const fillProgress = useAnimatedFill();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const fillProps = useAnimatedProps(() => ({
    // A round cap still paints a dot when the stroke has no length.
    strokeOpacity: fillProgress.value > 0 ? 1 : 0,
    strokeDashoffset: circumference * (1 - fillProgress.value),
  }));

  const circle = {
    cx: size / 2,
    cy: size / 2,
    fill: "none",
    r: radius,
    strokeWidth,
  };

  return (
    <View
      className="absolute inset-0 -rotate-90"
      data-slot="progress-track"
      pointerEvents="none"
    >
      <Svg height={size} width={size}>
        <StyledCircle
          {...circle}
          className="text-border dark:text-primary/20"
        />
        <AnimatedCircle
          {...circle}
          animatedProps={fillProps}
          data-slot="progress-indicator"
          stroke={primaryColor}
          strokeDasharray={[circumference, circumference]}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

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
  const { max, value, variant } = useProgress();
  const percent = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <Text
      className={cn(
        variant === "ring"
          ? "text-2xl font-semibold tabular-nums"
          : "text-muted-foreground ml-auto text-sm tabular-nums",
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
export const progressVariants = cva("", {
  defaultVariants: {
    variant: "linear",
  },
  variants: {
    variant: {
      linear: "h-1.5 w-full",
      ring: "items-center justify-center",
      steps: "h-1.5 w-full flex-row gap-1",
    },
  },
});
