import type { IconNode } from "lucide";
import type { Color } from "nitro-ui-tgfx";
import {
  Canvas,
  Circle,
  Group,
  Line,
  Oval,
  Path,
  Rect,
  RoundedRect,
} from "nitro-ui-tgfx";
import { useCSSVariable, useResolveClassNames } from "uniwind";
import { cn } from "@/registry/lib/utils";

// Types
export type IconProps = {
  className?: string;
  color?: Color;
  size?: number;
  strokeWidth?: number;
};

export type LucideIcon = React.ComponentType<IconProps>;

// Constants
const POINTS_SEPARATOR = /[\s,]+/u;

// Helpers
const toNumber = (value: string | number | undefined, fallback = 0): number => {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    return Number.isNaN(parsed) ? fallback : parsed;
  }
  return fallback;
};

const pointsToPath = (points: string, close: boolean): string => {
  const nums = points
    .trim()
    .split(POINTS_SEPARATOR)
    .map(Number.parseFloat)
    .filter((n) => !Number.isNaN(n));

  if (nums.length < 2) {
    return "";
  }

  let d = `M${nums[0]} ${nums[1]}`;
  for (let i = 2; i + 1 < nums.length; i += 2) {
    d += ` L${nums[i]} ${nums[i + 1]}`;
  }
  return close ? `${d} Z` : d;
};

const renderRectElement = (
  attrs: Record<string, string | number | undefined>,
  key: string
) => {
  const x = toNumber(attrs.x);
  const y = toNumber(attrs.y);
  const width = toNumber(attrs.width);
  const height = toNumber(attrs.height);
  const rx = attrs.rx === undefined ? undefined : toNumber(attrs.rx);
  const ry = attrs.ry === undefined ? undefined : toNumber(attrs.ry);

  if (rx !== undefined || ry !== undefined) {
    return (
      <RoundedRect
        height={height}
        key={key}
        rx={rx ?? ry}
        ry={ry ?? rx}
        width={width}
        x={x}
        y={y}
      />
    );
  }
  return <Rect height={height} key={key} width={width} x={x} y={y} />;
};

const renderPolyElement = (
  attrs: Record<string, string | number | undefined>,
  key: string,
  close: boolean
) => {
  const points = typeof attrs.points === "string" ? attrs.points : "";
  const d = pointsToPath(points, close);
  return d ? <Path key={key} path={d} /> : null;
};

const renderIconElement = (
  tag: string,
  attrs: Record<string, string | number | undefined>,
  index: number
) => {
  const key = `${tag}-${index}`;

  switch (tag) {
    case "path": {
      const d = typeof attrs.d === "string" ? attrs.d : "";
      return d ? <Path key={key} path={d} /> : null;
    }
    case "circle": {
      return (
        <Circle
          cx={toNumber(attrs.cx)}
          cy={toNumber(attrs.cy)}
          key={key}
          r={toNumber(attrs.r)}
        />
      );
    }
    case "line": {
      return (
        <Line
          key={key}
          x1={toNumber(attrs.x1)}
          x2={toNumber(attrs.x2)}
          y1={toNumber(attrs.y1)}
          y2={toNumber(attrs.y2)}
        />
      );
    }
    case "rect": {
      return renderRectElement(attrs, key);
    }
    case "ellipse": {
      const cx = toNumber(attrs.cx);
      const cy = toNumber(attrs.cy);
      const rx = toNumber(attrs.rx);
      const ry = toNumber(attrs.ry);
      return (
        <Oval
          height={ry * 2}
          key={key}
          width={rx * 2}
          x={cx - rx}
          y={cy - ry}
        />
      );
    }
    case "polyline": {
      return renderPolyElement(attrs, key, false);
    }
    case "polygon": {
      return renderPolyElement(attrs, key, true);
    }
    default: {
      return null;
    }
  }
};

// Factory
export const createStyledIcon = (iconNode: IconNode): LucideIcon => {
  const StyledIcon = ({
    className,
    color,
    size,
    strokeWidth = 2,
  }: IconProps) => {
    const resolved = useResolveClassNames(
      cn("text-foreground size-6", className)
    ) as {
      color?: Color;
      height?: number;
      width?: number;
    };
    const fallbackForeground = useCSSVariable("--color-foreground") as
      | Color
      | undefined;

    const resolvedWidth =
      size ??
      (typeof resolved.width === "number" ? resolved.width : undefined) ??
      24;
    const resolvedHeight =
      size ??
      (typeof resolved.height === "number" ? resolved.height : undefined) ??
      resolvedWidth;
    const resolvedColor =
      color ?? resolved.color ?? fallbackForeground ?? "#000000";

    const scaleX = resolvedWidth / 24;
    const scaleY = resolvedHeight / 24;

    return (
      <Canvas layout={{ height: resolvedHeight, width: resolvedWidth }}>
        <Group
          color={resolvedColor}
          strokeCap="round"
          strokeJoin="round"
          strokeWidth={strokeWidth}
          style="stroke"
          transform={[{ scaleX }, { scaleY }]}
        >
          {iconNode.map(([tag, attrs], index) =>
            renderIconElement(tag, attrs, index)
          )}
        </Group>
      </Canvas>
    );
  };

  return StyledIcon;
};
