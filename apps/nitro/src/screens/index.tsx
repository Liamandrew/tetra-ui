import { Platform } from "nitro-ui-core";
import { type StackNavigationProp, useNavigation } from "nitro-ui-navigation";
import { useState } from "react";
import {
  type ComponentName,
  componentGroups,
  componentTitle,
  filterComponents,
} from "@/catalog";
import { ScreenScrollView } from "@/components/screen-scroll-view";
import { ThemeToggle, useHeaderThemeToggle } from "@/components/theme-toggle";
import { Button, ButtonText } from "@/components/ui/button";
import { ChevronRightIcon } from "@/components/ui/icons";
import {
  InlineList,
  InlineListItem,
  InlineListItemAddon,
  InlineListItemAddonIcon,
  InlineListItemTitle,
} from "@/components/ui/inline-list";
import { SearchInput } from "@/components/ui/search-input";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export type RootStackParamList = {
  Index: undefined;
  ComponentDetail: { name: ComponentName };
};

export function IndexScreen() {
  useHeaderThemeToggle();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState("");
  const results = filterComponents(componentGroups, query);

  return (
    <ScreenScrollView contentContainerClassName="pb-10">
      <Stack className="items-center" direction="row" gap="sm">
        <Stack className="flex-1">
          <SearchInput
            onChangeText={setQuery}
            placeholder="Search components"
            value={query}
          />
        </Stack>
        {Platform.OS === "ios" ? null : <ThemeToggle />}
      </Stack>

      {results.map(({ group, names }) => (
        <InlineList key={group} title={group}>
          {names.map((name) => (
            <InlineListItem
              key={name}
              onPress={() => navigation.navigate("ComponentDetail", { name })}
            >
              <InlineListItemTitle>{componentTitle(name)}</InlineListItemTitle>
              <InlineListItemAddon align="inline-end">
                <InlineListItemAddonIcon>
                  <ChevronRightIcon />
                </InlineListItemAddonIcon>
              </InlineListItemAddon>
            </InlineListItem>
          ))}
        </InlineList>
      ))}

      {results.length === 0 ? (
        <Stack className="items-center py-10" gap="sm">
          <Text className="font-semibold">No matches for “{query.trim()}”</Text>
          <Button onPress={() => setQuery("")} variant="link">
            <ButtonText>Clear search</ButtonText>
          </Button>
        </Stack>
      ) : null}
    </ScreenScrollView>
  );
}
