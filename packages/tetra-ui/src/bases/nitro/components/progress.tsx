import { cva, type VariantProps } from "class-variance-authority";
import {
  AnimationCurve,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { cn } from "@/registry/lib/utils";
import { Text, type TextProps } from "@/registry/ui/text";

// Constants
const ANIMATION_DURATION_SEC = 0.32;

// Types
type ProgressContextValue = VariantProps<typeof progressVariants> & {
  value: number;
  max: number;
};

export type ProgressProps = ViewProps &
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

// Components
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
      <View className={cn("flex w-full flex-col gap-2", className)} {...props}>
        {children}
        {variant === "steps" ? <ProgressSteps /> : <ProgressTrack />}
      </View>
    </ProgressContext.Provider>
  );
}

export function ProgressLabel({ className, ...props }: TextProps) {
  return (
    <Text
      className={cn("text-foreground text-sm font-medium", className)}
      {...props}
    />
  );
}

export function ProgressValue({ className }: { className?: string }) {
  const { max, value } = useProgress();
  const percentage = max > 0 ? Math.round((value / max) * 100) : 0;

  return (
    <Text
      className={cn("text-muted-foreground text-sm font-medium", className)}
    >
      {`${percentage}%`}
    </Text>
  );
}

function ProgressTrack({ className, ...props }: ViewProps) {
  const trackRef = useRef<ViewRef | null>(null);

  return (
    <View
      className={cn(
        progressVariants({ variant: "linear" }),
        "bg-muted relative w-full overflow-hidden rounded-full",
        className
      )}
      ref={trackRef}
      {...props}
    >
      <ProgressIndicator trackRef={trackRef} />
    </View>
  );
}

function ProgressIndicator({
  className,
  trackRef,
  ...props
}: ViewProps & { trackRef: React.RefObject<ViewRef | null> }) {
  const { max, value } = useProgress();
  const ratio = max > 0 ? Math.max(0, Math.min(value / max, 1)) : 0;
  const indicatorRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const view = indicatorRef.current;
    if (!view) {
      return;
    }

    const applyTransform = (animate: boolean) => {
      const trackWidth = trackRef.current?.getFrame().width ?? 0;
      const offsetX = trackWidth > 0 ? -trackWidth * (1 - ratio) : 0;

      if (!animate) {
        view.setTranslation(offsetX, 0, 0);
        return;
      }

      const animator = view.animate(
        ANIMATION_DURATION_SEC,
        AnimationCurve.EaseOut,
        () => {
          view.setTranslation(offsetX, 0, 0);
        }
      );
      animator.startAnimation();
    };

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      const frame = requestAnimationFrame(() => applyTransform(false));
      return () => cancelAnimationFrame(frame);
    }

    applyTransform(true);
  }, [ratio, trackRef]);

  return (
    <View
      className={cn("bg-primary h-full w-full rounded-full", className)}
      ref={indicatorRef}
      {...props}
    />
  );
}

function ProgressStep({ filled }: { filled: boolean }) {
  const fillRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const view = fillRef.current;
    if (!view) {
      return;
    }

    const targetOpacity = filled ? 1 : 0;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      view.opacity = targetOpacity;
      return;
    }

    const animator = view.animate(0.24, AnimationCurve.EaseOut, () => {
      view.opacity = targetOpacity;
    });
    animator.startAnimation();
  }, [filled]);

  return (
    <View className="bg-muted relative h-full flex-1 overflow-hidden rounded-full">
      <View
        className="bg-primary absolute inset-0 rounded-full"
        isUserInteractionEnabled={false}
        ref={fillRef}
      />
    </View>
  );
}

function ProgressSteps({ className }: { className?: string }) {
  const { max, value } = useProgress();
  const stepCount = Math.max(1, Math.round(max));
  const steps = useMemo(
    () => Array.from({ length: stepCount }, (_, idx) => idx),
    [stepCount]
  );

  return (
    <View
      className={cn(
        progressVariants({ variant: "steps" }),
        "w-full flex-row gap-1",
        className
      )}
    >
      {steps.map((idx) => (
        <ProgressStep filled={idx < value} key={`progress-step-${idx}`} />
      ))}
    </View>
  );
}

// Styles
const progressVariants = cva("", {
  defaultVariants: {
    variant: "linear",
  },
  variants: {
    variant: {
      linear: "h-2",
      steps: "h-1.5",
    },
  },
});
