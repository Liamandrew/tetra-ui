import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  View,
} from "react-native";
import Svg, { Polyline } from "react-native-svg";
import { withUniwind } from "uniwind";
import { cn } from "@/registry/lib/utils";
import { Text } from "@/registry/ui/text";

// Constants
const DEFAULT_HEIGHT = 120;
const LINE_INSET = 8;
const BAR_FILL = 0.6;
const MAX_BAR_WIDTH = 28;
const Y_LABEL_HEIGHT = 24;
const SELECT_ACTIONS = [{ name: "increment" }, { name: "decrement" }];

// Types
type ChartScale = "band" | "point";

export type ChartPoint = {
  label: string;
  value: number;
  /** Read by screen readers in place of the label and value. */
  accessibilityLabel?: string;
};

export type ChartContextValue = {
  data: readonly ChartPoint[];
  /** Height of the plot. */
  height: number;
  /** Width of the plot, or 0 until it has been measured. */
  width: number;
  max: number;
  ticks: readonly number[];
  selectedIndex?: number;
  /** Horizontal center of a data point within the plot. */
  toX: (index: number) => number;
  /** Vertical position of a value within the plot. */
  toY: (value: number) => number;
};

type ChartInternalContextValue = ChartContextValue & {
  bandWidth: number;
  scale: ChartScale;
  select?: (index: number) => void;
  selectAt?: (x: number) => void;
  setWidth: (width: number) => void;
};

type ChartRootProps = React.ComponentProps<typeof View> & {
  data: readonly ChartPoint[];
  /** Top of the vertical scale, which starts at zero. Defaults to the largest value. */
  max?: number;
  /** Values marked by the grid and vertical axis. */
  ticks?: readonly number[];
  /** Height of the plot in points. */
  height?: number;
  selectedIndex?: number;
  defaultSelectedIndex?: number;
  /** Makes the plot pressable. */
  onSelect?: (index: number) => void;
};

export type LineChartProps = ChartRootProps;
export type BarChartProps = ChartRootProps;
export type ChartContentProps = React.ComponentProps<typeof View>;
export type ChartPlotProps = Omit<
  React.ComponentProps<typeof Pressable>,
  "children" | "style"
> & {
  /** What the chart shows. */
  accessibilityLabel: string;
  children?: React.ReactNode;
  style?: React.ComponentProps<typeof View>["style"];
};
export type ChartGridProps = React.ComponentProps<typeof View>;
export type ChartLineProps = Omit<
  React.ComponentProps<typeof StyledPolyline>,
  "points"
>;
export type ChartDotProps = React.ComponentProps<typeof View> & {
  index: number;
};
export type ChartDotsProps = Omit<ChartDotProps, "index">;
export type ChartBarProps = React.ComponentProps<typeof View> & {
  index: number;
};
export type ChartBarsProps = Omit<ChartBarProps, "index">;
export type ChartXAxisProps = React.ComponentProps<typeof View> & {
  format?: (point: ChartPoint, index: number) => string | number;
  labelClassName?: string;
};
export type ChartYAxisProps = React.ComponentProps<typeof View> & {
  format?: (value: number) => string | number;
  labelClassName?: string;
};

// Context
const ChartContext = createContext<ChartInternalContextValue | null>(null);

const useChartContext = () => {
  const context = useContext(ChartContext);
  if (!context) {
    throw new Error(
      "Chart components must be used within a LineChart or BarChart"
    );
  }
  return context;
};

export const useChart = (): ChartContextValue => useChartContext();

// Utils
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const describePoint = (point: ChartPoint) =>
  point.accessibilityLabel ?? `${point.label}, ${point.value}`;

/** Labels such as weekday initials can repeat, so position is part of the key. */
const keyed = (data: readonly ChartPoint[]) =>
  data.map((point, index) => ({
    index,
    key: `${index}:${point.label}`,
    point,
  }));

// Components
const StyledPolyline = withUniwind(Polyline, {
  stroke: { fromClassName: "className", styleProperty: "color" },
});

const ChartRoot = ({
  children,
  className,
  data,
  defaultSelectedIndex,
  height = DEFAULT_HEIGHT,
  max: maxProp,
  onSelect,
  scale,
  selectedIndex: selectedIndexProp,
  ticks: ticksProp,
  ...props
}: ChartRootProps & { scale: ChartScale }) => {
  const [width, setWidth] = useState(0);
  const [internalIndex, setInternalIndex] = useState(defaultSelectedIndex);
  const isControlled = selectedIndexProp !== undefined;
  const selectedIndex = selectedIndexProp ?? internalIndex;

  const max =
    maxProp ?? data.reduce((largest, { value }) => Math.max(largest, value), 0);
  const count = data.length;
  const isDrawable =
    count > 0 &&
    Number.isFinite(max) &&
    data.every(({ value }) => Number.isFinite(value));

  const ticks = useMemo(
    () => ticksProp ?? (max > 0 ? [max, max / 2, 0] : [0]),
    [max, ticksProp]
  );

  const select = useCallback(
    (index: number) => {
      const next = clamp(index, 0, count - 1);
      if (!isControlled) {
        setInternalIndex(next);
      }
      onSelect?.(next);
    },
    [count, isControlled, onSelect]
  );

  const ctx = useMemo(() => {
    const isBand = scale === "band";
    // Leaves room for dots at the edges of a line.
    const inset = isBand ? 0 : LINE_INSET;
    const innerWidth = Math.max(0, width - 2 * inset);
    const innerHeight = Math.max(0, height - 2 * inset);
    const bandWidth = isBand ? innerWidth / count : innerWidth / (count - 1);

    const toX = (index: number) => {
      if (isBand) {
        return (index + 0.5) * bandWidth;
      }
      return count === 1 ? width / 2 : inset + index * bandWidth;
    };

    const toY = (value: number) =>
      inset + (1 - (max > 0 ? clamp(value / max, 0, 1) : 0)) * innerHeight;

    const selectAt = (x: number) => {
      if (innerWidth > 0) {
        const position = (x - inset) / bandWidth;
        select(
          count === 1 ? 0 : isBand ? Math.floor(position) : Math.round(position)
        );
      }
    };

    return {
      bandWidth,
      data,
      height,
      max,
      scale,
      select: onSelect ? select : undefined,
      selectAt: onSelect ? selectAt : undefined,
      selectedIndex,
      setWidth,
      ticks,
      toX,
      toY,
      width,
    };
  }, [
    count,
    data,
    height,
    max,
    onSelect,
    scale,
    select,
    selectedIndex,
    ticks,
    width,
  ]);

  if (!isDrawable) {
    return null;
  }

  return (
    <ChartContext.Provider value={ctx}>
      <View
        className={cn("w-full flex-row gap-2", className)}
        data-slot="chart"
        {...props}
      >
        {children}
      </View>
    </ChartContext.Provider>
  );
};

export const LineChart = (props: LineChartProps) => (
  <ChartRoot {...props} scale="point" />
);

export const BarChart = (props: BarChartProps) => (
  <ChartRoot {...props} scale="band" />
);

/** Stacks the plot and horizontal axis beside the vertical axis. */
export const ChartContent = ({ className, ...props }: ChartContentProps) => {
  return (
    <View
      className={cn("flex-1 gap-2", className)}
      data-slot="chart-content"
      {...props}
    />
  );
};

export const ChartPlot = ({
  accessibilityValue,
  children,
  onAccessibilityAction,
  onLayout,
  onPress,
  style,
  ...props
}: ChartPlotProps) => {
  const { data, height, select, selectAt, selectedIndex, setWidth, width } =
    useChartContext();
  const selectedPoint =
    selectedIndex === undefined ? undefined : data[selectedIndex];

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
    onLayout?.(event);
  };

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event);
    selectAt?.(event.nativeEvent.locationX);
  };

  const handleAccessibilityAction = (event: AccessibilityActionEvent) => {
    onAccessibilityAction?.(event);
    if (event.nativeEvent.actionName === "increment") {
      select?.(selectedIndex === undefined ? 0 : selectedIndex + 1);
    }
    if (event.nativeEvent.actionName === "decrement") {
      select?.(
        selectedIndex === undefined ? data.length - 1 : selectedIndex - 1
      );
    }
  };

  const plotProps = {
    accessibilityValue: accessibilityValue ?? {
      text:
        select && selectedPoint
          ? describePoint(selectedPoint)
          : data.map(describePoint).join("; "),
    },
    accessible: true,
    "data-slot": "chart-plot",
    onLayout: handleLayout,
    style: [{ height }, style],
  };
  const marks = width > 0 ? children : null;

  // A static plot leaves presses to whatever contains it.
  if (!(select || onPress)) {
    return (
      <View accessibilityRole="image" {...plotProps} {...props}>
        {marks}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityActions={select ? SELECT_ACTIONS : undefined}
      accessibilityRole={select ? "adjustable" : "button"}
      {...plotProps}
      {...props}
      onAccessibilityAction={handleAccessibilityAction}
      onPress={handlePress}
    >
      {/* Keeps touch coordinates relative to the plot. */}
      <View className="absolute inset-0" pointerEvents="none">
        {marks}
      </View>
    </Pressable>
  );
};

export const ChartGrid = ({ className, style, ...props }: ChartGridProps) => {
  const { ticks, toY } = useChartContext();
  return ticks.map((tick) => (
    <View
      className={cn("bg-border absolute inset-x-0 h-px", className)}
      data-slot="chart-grid"
      key={tick}
      style={[{ top: toY(tick) }, style]}
      {...props}
    />
  ));
};

export const ChartLine = ({ className, ...props }: ChartLineProps) => {
  const { data, height, toX, toY, width } = useChartContext();
  return (
    <View className="absolute inset-0" data-slot="chart-line">
      <Svg height={height} width={width}>
        <StyledPolyline
          className={cn("text-primary", className)}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          {...props}
          points={data
            .map(({ value }, index) => `${toX(index)},${toY(value)}`)
            .join(" ")}
        />
      </Svg>
    </View>
  );
};

export const ChartDot = ({
  className,
  index,
  style,
  ...props
}: ChartDotProps) => {
  const { data, selectedIndex, toX, toY } = useChartContext();
  const point = data[index];

  if (!point) {
    return null;
  }

  return (
    <View
      className={cn(
        "bg-primary border-background absolute -translate-x-1/2 -translate-y-1/2 rounded-full",
        index === selectedIndex ? "size-4 border-2" : "size-2",
        className
      )}
      data-slot="chart-dot"
      style={[{ left: toX(index), top: toY(point.value) }, style]}
      {...props}
    />
  );
};

export const ChartDots = (props: ChartDotsProps) => {
  const { data } = useChartContext();
  return keyed(data).map(({ index, key }) => (
    <ChartDot index={index} key={key} {...props} />
  ));
};

export const ChartBar = ({
  className,
  index,
  style,
  ...props
}: ChartBarProps) => {
  const { bandWidth, data, height, selectedIndex, toX, toY } =
    useChartContext();
  const point = data[index];

  if (!point) {
    return null;
  }

  const isDimmed = selectedIndex !== undefined && selectedIndex !== index;

  return (
    <View
      className={cn(
        "absolute bottom-0 -translate-x-1/2 rounded-t-md",
        isDimmed ? "bg-muted-foreground/40" : "bg-primary",
        className
      )}
      data-slot="chart-bar"
      style={[
        {
          height: height - toY(point.value),
          left: toX(index),
          width: Math.min(bandWidth * BAR_FILL, MAX_BAR_WIDTH),
        },
        style,
      ]}
      {...props}
    />
  );
};

export const ChartBars = (props: ChartBarsProps) => {
  const { data } = useChartContext();
  return keyed(data).map(({ index, key }) => (
    <ChartBar index={index} key={key} {...props} />
  ));
};

/** Labels every bar, or the first and last point of a line. */
export const ChartXAxis = ({
  className,
  format = ({ label }) => label,
  labelClassName,
  ...props
}: ChartXAxisProps) => {
  const { data, scale } = useChartContext();
  const isBand = scale === "band";
  const labels = keyed(data).filter(
    ({ index }) => isBand || index === 0 || index === data.length - 1
  );

  return (
    <View
      accessibilityElementsHidden
      className={cn(
        "flex-row",
        labels.length === 1 ? "justify-center" : "justify-between",
        className
      )}
      data-slot="chart-x-axis"
      importantForAccessibility="no-hide-descendants"
      {...props}
    >
      {labels.map(({ index, key, point }) => (
        <Text
          adjustsFontSizeToFit={isBand}
          className={cn(
            "text-muted-foreground text-xs tabular-nums",
            isBand ? "flex-1 text-center" : "shrink",
            labelClassName
          )}
          key={key}
          numberOfLines={1}
        >
          {format(point, index)}
        </Text>
      ))}
    </View>
  );
};

export const ChartYAxis = ({
  className,
  format = (value) => value,
  labelClassName,
  style,
  ...props
}: ChartYAxisProps) => {
  const { height, ticks, toY } = useChartContext();
  return (
    <View
      accessibilityElementsHidden
      className={cn("items-end", className)}
      data-slot="chart-y-axis"
      importantForAccessibility="no-hide-descendants"
      style={[{ height }, style]}
      {...props}
    >
      {ticks.map((tick) => (
        // The negative margin lets each label set the axis width without
        // pushing the next one down.
        <View
          className="-mb-6 h-6 justify-center"
          key={tick}
          style={{ top: toY(tick) - Y_LABEL_HEIGHT / 2 }}
        >
          <Text
            className={cn(
              "text-muted-foreground text-xs tabular-nums",
              labelClassName
            )}
          >
            {format(tick)}
          </Text>
        </View>
      ))}
    </View>
  );
};
