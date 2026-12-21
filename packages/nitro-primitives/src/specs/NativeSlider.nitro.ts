import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/NativeSlider";

@iOS({
  language: "swift",
  implementation: { className: "HybridNativeSlider" },
})
@Android({
  language: "kotlin",
  implementation: { className: "HybridNativeSlider" },
})
export declare class NativeSlider extends View {
  public constructor();
  value: number;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  tintColor: number | undefined;
  onValueChange: ((value: number) => void) | undefined;
}
