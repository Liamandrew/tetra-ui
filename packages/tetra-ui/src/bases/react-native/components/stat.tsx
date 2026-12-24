import { View } from "react-native";
import { cn } from "@/registry/lib/utils";
import { Text } from "@/registry/ui/text";

// Types
export type StatProps = React.ComponentProps<typeof View>;
export type StatLabelProps = React.ComponentProps<typeof Text>;
export type StatValueProps = React.ComponentProps<typeof Text>;
export type StatUnitProps = React.ComponentProps<typeof Text>;
export type StatDescriptionProps = React.ComponentProps<typeof Text>;

// Components
export const Stat = ({ className, ...props }: StatProps) => {
  return (
    <View
      accessible
      className={cn("flex-1 gap-1", className)}
      data-slot="stat"
      {...props}
    />
  );
};

export const StatLabel = ({ className, ...props }: StatLabelProps) => {
  return (
    <Text
      adjustsFontSizeToFit
      className={cn("text-muted-foreground text-xs", className)}
      data-slot="stat-label"
      numberOfLines={1}
      {...props}
    />
  );
};

export const StatValue = ({ className, ...props }: StatValueProps) => {
  return (
    <Text
      adjustsFontSizeToFit
      className={cn("text-2xl font-bold tabular-nums", className)}
      data-slot="stat-value"
      numberOfLines={1}
      {...props}
    />
  );
};

/** Nest inside StatValue so the unit shares its baseline and shrinks with it. */
export const StatUnit = ({ className, ...props }: StatUnitProps) => {
  return (
    <Text
      className={cn("text-muted-foreground text-sm font-medium", className)}
      data-slot="stat-unit"
      {...props}
    />
  );
};

export const StatDescription = ({
  className,
  ...props
}: StatDescriptionProps) => {
  return (
    <Text
      className={cn("text-muted-foreground text-xs", className)}
      data-slot="stat-description"
      {...props}
    />
  );
};
