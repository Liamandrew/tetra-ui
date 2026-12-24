import {
  Children,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  View,
} from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import { cn } from "@/registry/lib/utils";
import { Text } from "@/registry/ui/text";

// Constants
const ACTIONS = [{ name: "increment" }, { name: "decrement" }];
const ACCESSIBILITY_STEP = 0.05;
const GESTURE_ACTIVE_OFFSET_X = 4;
const GESTURE_FAIL_OFFSET_Y = 12;

// Types
export type MediaScrubberContextValue = {
  max: number;
  /** Position under the finger while scrubbing, otherwise the `value` prop. */
  value: number;
  scrubbing: boolean;
  disabled: boolean;
};

type MediaScrubberInternalContextValue = MediaScrubberContextValue & {
  width: number;
};

export type MediaScrubberProps = React.ComponentProps<typeof View> & {
  accessibilityLabel: string;
  /** Read as the current position, such as "1:24 of 3:10". */
  accessibilityValueText?: string;
  value: number;
  max: number;
  disabled?: boolean;
  /** Called as the position moves. */
  onScrub?: (value: number) => void;
  onScrubStart?: () => void;
  /** Replaces onScrubEnd when an active drag is interrupted. */
  onScrubCancel?: () => void;
  /** Called with the final position when a drag, tap, or step finishes. */
  onScrubEnd?: (value: number) => void;
  /** Replaces the 5% step screen readers take forward. */
  onNext?: () => void;
  /** Replaces the 5% step screen readers take back. */
  onPrevious?: () => void;
};

export type MediaScrubberTrackProps = React.ComponentProps<typeof View>;
export type MediaScrubberRangeProps = React.ComponentProps<typeof View>;
export type MediaScrubberBufferProps = React.ComponentProps<typeof View> & {
  /** How far the media has loaded. */
  value: number;
};
export type MediaScrubberMarkerProps = React.ComponentProps<typeof View> & {
  value: number;
  /** Drawn taller and in the primary color. */
  highlighted?: boolean;
};
export type MediaScrubberThumbProps = React.ComponentProps<typeof View>;
export type MediaScrubberTooltipProps = Omit<
  React.ComponentProps<typeof View>,
  "children"
> & {
  children: React.ReactNode | ((value: number) => React.ReactNode);
};

// Context
const MediaScrubberContext =
  createContext<MediaScrubberInternalContextValue | null>(null);

const useMediaScrubberContext = () => {
  const context = useContext(MediaScrubberContext);
  if (!context) {
    throw new Error(
      "MediaScrubber components must be used within a MediaScrubber"
    );
  }
  return context;
};

export const useMediaScrubber = (): MediaScrubberContextValue =>
  useMediaScrubberContext();

// Utils
const clamp = (value: number, max: number) =>
  Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;

const toPercent = (value: number, max: number) =>
  `${max > 0 ? (clamp(value, max) / max) * 100 : 0}%` as const;

// Components
export const MediaScrubber = ({
  accessibilityState,
  accessibilityValueText,
  children,
  className,
  disabled = false,
  max: duration,
  onAccessibilityAction,
  onLayout,
  onNext,
  onPrevious,
  onScrub,
  onScrubCancel,
  onScrubEnd,
  onScrubStart,
  value: position,
  ...props
}: MediaScrubberProps) => {
  const [width, setWidth] = useState(0);
  // Follows the finger even when the player is slow to report a seek.
  const [scrubValue, setScrubValue] = useState<number | null>(null);

  const max = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const scrubbing = scrubValue !== null;
  const value = clamp(scrubValue ?? position, max);
  const enabled = max > 0 && !disabled;

  const valueAt = (x: number) =>
    width > 0 ? (clamp(x, width) / width) * max : value;

  const jumpTo = (next: number) => {
    onScrubStart?.();
    onScrub?.(next);
    onScrubEnd?.(next);
  };

  const pan = usePanGesture({
    // Leave vertical drags to a parent scroll view.
    activeOffsetX: [-GESTURE_ACTIVE_OFFSET_X, GESTURE_ACTIVE_OFFSET_X],
    enabled,
    failOffsetY: [-GESTURE_FAIL_OFFSET_Y, GESTURE_FAIL_OFFSET_Y],
    onActivate: (event) => {
      setScrubValue(valueAt(event.x));
      onScrubStart?.();
    },
    // Unlike onFinalize, this only runs after onActivate.
    onDeactivate: (event) => {
      setScrubValue(null);
      if (event.canceled) {
        onScrubCancel?.();
        return;
      }
      onScrubEnd?.(valueAt(event.x));
    },
    onUpdate: (event) => {
      const next = valueAt(event.x);
      setScrubValue(next);
      onScrub?.(next);
    },
    runOnJS: true,
  });
  const tap = useTapGesture({
    enabled,
    onActivate: (event) => jumpTo(valueAt(event.x)),
    runOnJS: true,
  });
  const gesture = useExclusiveGestures(pan, tap);

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
    onLayout?.(event);
  };

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    onAccessibilityAction?.(event);
    if (!enabled) {
      return;
    }
    const step = max * ACCESSIBILITY_STEP;
    if (event.nativeEvent.actionName === "increment") {
      if (onNext) {
        onNext();
      } else {
        jumpTo(clamp(value + step, max));
      }
    }
    if (event.nativeEvent.actionName === "decrement") {
      if (onPrevious) {
        onPrevious();
      } else {
        jumpTo(clamp(value - step, max));
      }
    }
  };

  const ctx = useMemo(
    () => ({ disabled, max, scrubbing, value, width }),
    [disabled, max, scrubbing, value, width]
  );

  const accessibilityValue = accessibilityValueText
    ? { text: accessibilityValueText }
    : { max, min: 0, now: value };

  return (
    <MediaScrubberContext.Provider value={ctx}>
      <GestureDetector gesture={gesture}>
        <View
          accessibilityActions={enabled ? ACTIONS : undefined}
          accessibilityRole="adjustable"
          accessibilityState={{ ...accessibilityState, disabled: !enabled }}
          accessibilityValue={max > 0 ? accessibilityValue : undefined}
          accessible
          className={cn(
            "h-11 w-full justify-center",
            disabled && "opacity-50",
            className
          )}
          data-slot="media-scrubber"
          {...props}
          onAccessibilityAction={handleAccessibilityAction}
          onLayout={handleLayout}
        >
          {children}
        </View>
      </GestureDetector>
    </MediaScrubberContext.Provider>
  );
};

export const MediaScrubberTrack = ({
  className,
  ...props
}: MediaScrubberTrackProps) => {
  return (
    <View
      className={cn(
        "bg-border dark:bg-primary/20 h-1 w-full overflow-hidden rounded-full",
        className
      )}
      data-slot="media-scrubber-track"
      {...props}
    />
  );
};

export const MediaScrubberRange = ({
  className,
  style,
  ...props
}: MediaScrubberRangeProps) => {
  const { max, value } = useMediaScrubberContext();
  return (
    <View
      className={cn("bg-primary absolute inset-y-0 left-0", className)}
      data-slot="media-scrubber-range"
      style={[{ width: toPercent(value, max) }, style]}
      {...props}
    />
  );
};

export const MediaScrubberBuffer = ({
  className,
  style,
  value,
  ...props
}: MediaScrubberBufferProps) => {
  const { max } = useMediaScrubberContext();
  return (
    <View
      className={cn(
        "bg-muted-foreground/40 absolute inset-y-0 left-0",
        className
      )}
      data-slot="media-scrubber-buffer"
      style={[{ width: toPercent(value, max) }, style]}
      {...props}
    />
  );
};

export const MediaScrubberMarker = ({
  className,
  highlighted = false,
  style,
  value,
  ...props
}: MediaScrubberMarkerProps) => {
  const { max } = useMediaScrubberContext();

  if (max === 0) {
    return null;
  }

  return (
    <View
      className={cn(
        "absolute w-0.5 -translate-x-1/2 rounded-full",
        highlighted ? "bg-primary h-6" : "bg-muted-foreground/60 h-3",
        className
      )}
      data-slot="media-scrubber-marker"
      pointerEvents="none"
      style={[{ left: toPercent(value, max) }, style]}
      {...props}
    />
  );
};

export const MediaScrubberThumb = ({
  className,
  style,
  ...props
}: MediaScrubberThumbProps) => {
  const { max, value } = useMediaScrubberContext();
  return (
    <View
      className={cn(
        "bg-primary border-background absolute size-4 -translate-x-1/2 items-center justify-center rounded-full border-2",
        className
      )}
      data-slot="media-scrubber-thumb"
      pointerEvents="none"
      style={[{ left: toPercent(value, max) }, style]}
      {...props}
    />
  );
};

/** Floats above the thumb while scrubbing and stays within the track. */
export const MediaScrubberTooltip = ({
  children,
  className,
  onLayout,
  style,
  ...props
}: MediaScrubberTooltipProps) => {
  const { max, scrubbing, value, width } = useMediaScrubberContext();
  const [tooltipWidth, setTooltipWidth] = useState(0);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      setTooltipWidth(event.nativeEvent.layout.width);
      onLayout?.(event);
    },
    [onLayout]
  );

  if (!scrubbing || max === 0) {
    return null;
  }

  const center = (value / max) * width;
  const left = clamp(
    center - tooltipWidth / 2,
    Math.max(0, width - tooltipWidth)
  );
  const content = typeof children === "function" ? children(value) : children;

  return (
    <View
      className={cn(
        "bg-popover border-border absolute bottom-full rounded-lg border px-2 py-1 shadow-sm",
        className
      )}
      data-slot="media-scrubber-tooltip"
      onLayout={handleLayout}
      pointerEvents="none"
      style={[{ left, opacity: tooltipWidth > 0 ? 1 : 0 }, style]}
      {...props}
    >
      {Children.map(content, (child) =>
        typeof child === "string" || typeof child === "number" ? (
          <Text className="text-popover-foreground text-xs font-medium tabular-nums">
            {child}
          </Text>
        ) : (
          child
        )
      )}
    </View>
  );
};
