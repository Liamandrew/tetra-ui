import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/NativeActivityIndicator";

export type ActivityIndicatorSize = "small" | "large";

@iOS({
  language: "swift",
  implementation: { className: "HybridNativeActivityIndicator" },
})
@Android({
  language: "kotlin",
  implementation: { className: "HybridNativeActivityIndicator" },
})
export declare class NativeActivityIndicator extends View {
  public constructor();
  animating: boolean;
  size: ActivityIndicatorSize;
  color: number | undefined;
}
