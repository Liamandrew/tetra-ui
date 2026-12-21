import {
  type ColorValue,
  processColor,
  registerView,
  type SharedViewProps,
  viewPropsSetters,
} from "nitro-ui-renderer";
import { NativeSlider as NativeSliderHybrid } from "./specs/NativeSlider.nitro";

export type NativeSliderProps = Omit<SharedViewProps, "children"> & {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  tintColor?: ColorValue;
  onValueChange?: (value: number) => void;
};

declare module "nitro-ui-renderer" {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation requires interface
  interface ViewDefinitionMap {
    TetraNativeSlider: {
      view: NativeSliderHybrid;
      props: NativeSliderProps;
    };
  }
}

export const NativeSlider = registerView(
  "TetraNativeSlider",
  () => new NativeSliderHybrid(),
  {
    ...viewPropsSetters,
    disabled: (view, disabled) => {
      view.disabled = disabled ?? false;
    },
    max: (view, max) => {
      view.max = max ?? 100;
    },
    min: (view, min) => {
      view.min = min ?? 0;
    },
    onValueChange: (view, onValueChange) => {
      view.onValueChange = onValueChange;
    },
    step: (view, step) => {
      view.step = step ?? 1;
    },
    tintColor: (view, color) => {
      view.tintColor = color === undefined ? undefined : processColor(color);
    },
    value: (view, value) => {
      view.value = value ?? 0;
    },
  }
);
