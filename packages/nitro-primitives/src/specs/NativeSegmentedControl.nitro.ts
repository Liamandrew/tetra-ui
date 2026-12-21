import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/NativeSegmentedControl";

@iOS({
  language: "swift",
  implementation: { className: "HybridNativeSegmentedControl" },
})
@Android({
  language: "kotlin",
  implementation: { className: "HybridNativeSegmentedControl" },
})
export declare class NativeSegmentedControl extends View {
  public constructor();
  values: string[];
  selectedIndex: number;
  disabled: boolean;
  tintColor: number | undefined;
  onChange: ((selectedIndex: number) => void) | undefined;
}
