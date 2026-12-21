import {
  AnimationCurve,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import { useEffect, useRef } from "react";
import { cn } from "@/registry/lib/utils";

// Constants
const MIN_OPACITY = 0.4;
const MAX_OPACITY = 1;
const PULSE_DURATION_SEC = 0.9;
const PULSE_INTERVAL_MS = 900;

// Types
export type SkeletonGroupProps = ViewProps;
export type SkeletonProps = ViewProps;

// Components
export const SkeletonGroup = ({ className, ...props }: SkeletonGroupProps) => {
  return <View className={cn("flex flex-col gap-3", className)} {...props} />;
};

export const Skeleton = ({ className, ...props }: SkeletonProps) => {
  const viewRef = useRef<ViewRef | null>(null);

  useEffect(() => {
    let active = true;
    let dim = true;

    const pulse = () => {
      const view = viewRef.current;
      if (!(active && view)) {
        return;
      }
      const nextOpacity = dim ? MIN_OPACITY : MAX_OPACITY;
      dim = !dim;
      const animator = view.animate(
        PULSE_DURATION_SEC,
        AnimationCurve.EaseInOut,
        () => {
          view.opacity = nextOpacity;
        }
      );
      animator.startAnimation();
    };

    pulse();
    const interval = setInterval(pulse, PULSE_INTERVAL_MS);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <View
      className={cn("bg-accent w-full rounded-md", className)}
      ref={viewRef}
      {...props}
    />
  );
};
