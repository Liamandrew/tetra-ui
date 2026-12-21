import {
  NativeSlider,
  type NativeSliderProps,
} from "@tetra-ui/nitro-primitives";
import { useCSSVariable } from "uniwind";

// Types
export type SliderProps = NativeSliderProps;

// Components
export function Slider({
  max = 100,
  min = 0,
  step = 1,
  tintColor,
  layout,
  ...props
}: SliderProps) {
  const primaryColor = useCSSVariable("--color-primary") as string | undefined;

  return (
    <NativeSlider
      layout={{ width: "100%", ...layout }}
      max={max}
      min={min}
      step={step}
      tintColor={tintColor ?? primaryColor}
      {...props}
    />
  );
}
