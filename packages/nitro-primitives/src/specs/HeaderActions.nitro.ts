import { Android, iOS, type HybridObject } from "nitro-core";
import type { ViewController } from "nitro-ui-renderer/hybrids";

export * from "#nitro/HeaderActions";

@iOS({
  language: "swift",
  implementation: { className: "HybridHeaderActions" },
})
@Android({
  language: "kotlin",
  implementation: { className: "HybridHeaderActions" },
})
export declare class HeaderActions extends HybridObject {
  static setRightBarButton(
    viewController: ViewController,
    sfSymbol: string,
    accessibilityLabel: string,
    onPress: () => void
  ): void;
  static clearRightBarButton(viewController: ViewController): void;
}
