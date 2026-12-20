import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/NativeSwitch";

@iOS({ language: "swift", implementation: { className: "HybridNativeSwitch" } })
@Android({
  language: "kotlin",
  implementation: { className: "HybridNativeSwitch" },
})
export declare class NativeSwitch extends View {
  public constructor();
  value: boolean;
  disabled: boolean;
  onTintColor: number | undefined;
  thumbTintColor: number | undefined;
  onValueChange: ((value: boolean) => void) | undefined;
}
