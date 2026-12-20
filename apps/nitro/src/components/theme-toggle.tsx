import { HeaderActions } from "@tetra-ui/nitro-primitives";
import { Platform } from "nitro-ui-core";
import { useRootContext } from "nitro-ui-renderer";
import { useEffect } from "react";
import { Uniwind, useUniwind } from "uniwind";
import { Button, ButtonIcon } from "@/components/ui/button";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

export function useHeaderThemeToggle() {
  const viewController = useRootContext();
  const { theme } = useUniwind();
  const isLight = theme === "light";

  useEffect(() => {
    if (Platform.OS !== "ios") {
      return;
    }

    HeaderActions.setRightBarButton(
      viewController,
      isLight ? "moon" : "sun.max",
      isLight ? "Use dark mode" : "Use light mode",
      () => {
        Uniwind.setTheme(isLight ? "dark" : "light");
      }
    );

    return () => {
      HeaderActions.clearRightBarButton(viewController);
    };
  }, [isLight, viewController]);
}

export function ThemeToggle() {
  const { theme } = useUniwind();

  const Icon = theme === "light" ? MoonIcon : SunIcon;

  return (
    <Button
      onPress={() => Uniwind.setTheme(theme === "light" ? "dark" : "light")}
      size="icon-sm"
      variant="outline"
    >
      <ButtonIcon>
        <Icon />
      </ButtonIcon>
    </Button>
  );
}
