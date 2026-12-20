import {
  NativeSwitch,
  type NativeSwitchProps,
} from "@tetra-ui/nitro-primitives";
import { useCSSVariable } from "uniwind";

// Types
export type SwitchProps = Omit<NativeSwitchProps, "onTintColor"> & {
  onTintColor?: NativeSwitchProps["onTintColor"];
};

// Components
export const Switch = ({
  value = false,
  onValueChange,
  disabled = false,
  onTintColor,
  ...props
}: SwitchProps) => {
  const primaryColor = useCSSVariable("--color-primary") as string | undefined;

  return (
    <NativeSwitch
      disabled={disabled}
      onTintColor={onTintColor ?? primaryColor}
      onValueChange={onValueChange}
      value={value}
      {...props}
    />
  );
};
