import { Platform } from "nitro-ui-core";
import { useRoute } from "nitro-ui-navigation";
import type { ComponentName } from "@/catalog";
import { componentPreviews } from "@/components/previews";
import { ScreenScrollView } from "@/components/screen-scroll-view";
import { ThemeToggle, useHeaderThemeToggle } from "@/components/theme-toggle";
import { Stack } from "@/components/ui/stack";

type ComponentDetailRoute = {
  params: { name: ComponentName };
};

export function ComponentDetailScreen() {
  useHeaderThemeToggle();
  const route = useRoute() as ComponentDetailRoute;
  const Preview = componentPreviews[route.params.name];

  return (
    <ScreenScrollView contentContainerClassName="pb-10">
      {Platform.OS === "ios" ? null : (
        <Stack className="justify-end" direction="row">
          <ThemeToggle />
        </Stack>
      )}
      <Preview />
    </ScreenScrollView>
  );
}
