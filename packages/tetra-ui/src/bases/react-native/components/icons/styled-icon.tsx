import type { ComponentProps, ComponentType } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Svg from "react-native-svg";
import { withUniwind } from "uniwind";
import { cn } from "@/registry/lib/utils";

const styledSvgOptionMapping = {
  height: {
    fromClassName: "className",
    styleProperty: "height",
  },
  style: {
    fromClassName: "className",
  },
  width: {
    fromClassName: "className",
    styleProperty: "width",
  },
} as const;

export const StyledSvg = withUniwind(Svg, styledSvgOptionMapping);

/** The props an icon needs to accept for `className` to size and color it. */
type IconProps = {
  height?: number | string;
  style?: StyleProp<ViewStyle>;
  width?: number | string;
};

/** The icon's own type, with `className` added if it doesn't already have it. */
type StyledIconComponent<TIcon extends ComponentType<IconProps>> =
  "className" extends keyof ComponentProps<TIcon>
    ? TIcon
    : ComponentType<ComponentProps<TIcon> & { className?: string }>;

export const createStyledIcon = <TIcon extends ComponentType<IconProps>>(
  Icon: TIcon
): StyledIconComponent<TIcon> => {
  const UniwindIcon = withUniwind(
    Icon as ComponentType<IconProps>,
    styledSvgOptionMapping
  );

  const StyledIcon = ({
    className,
    ...props
  }: ComponentProps<typeof UniwindIcon>) => {
    return (
      <UniwindIcon
        className={cn("text-foreground size-6", className)}
        {...props}
      />
    );
  };

  return StyledIcon as unknown as StyledIconComponent<TIcon>;
};
