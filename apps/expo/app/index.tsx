import { router } from "expo-router";
import { useState } from "react";
import {
  blocks,
  componentGroups,
  componentTitle,
  filterComponents,
} from "@/catalog";
import { ScreenScrollView } from "@/components/screen";
import { Button, ButtonText } from "@/components/ui/button";
import {
  BellIcon,
  BookOpenIcon,
  CalendarPlusIcon,
  ChevronRightIcon,
  MailIcon,
  PlusIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import {
  InlineList,
  InlineListItem,
  InlineListItemAddon,
  InlineListItemAddonIcon,
  InlineListItemDescription,
  InlineListItemTitle,
} from "@/components/ui/inline-list";
import { SearchInput } from "@/components/ui/search-input";
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlItemLabel,
} from "@/components/ui/segmented-control";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const blockIcons = {
  booking: CalendarPlusIcon,
  discover: BookOpenIcon,
  inbox: MailIcon,
  onboarding: PlusIcon,
  settings: BellIcon,
  "sign-in": ShieldIcon,
};

export default function Index() {
  const [section, setSection] = useState("Components");
  const [query, setQuery] = useState("");
  const term = query.toLowerCase().trim().replaceAll("-", " ");
  const matches = (text: string) => text.toLowerCase().includes(term);
  const results = filterComponents(componentGroups, term);
  const screens = blocks.filter(
    (block) => matches(block.title) || matches(block.description)
  );
  const showBlocks = Boolean(term) || section === "Blocks";
  const showComponents = Boolean(term) || section === "Components";

  return (
    <ScreenScrollView
      contentContainerClassName="p-4 pb-10"
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
    >
      <SearchInput
        accessibilityLabel="Search components and blocks"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
        onChangeText={setQuery}
        placeholder="Search components and blocks"
        value={query}
      />
      {!term && (
        <SegmentedControl onValueChange={setSection} value={section}>
          {["Components", "Blocks"].map((title) => (
            <SegmentedControlItem key={title} value={title}>
              <SegmentedControlItemLabel>{title}</SegmentedControlItemLabel>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      )}
      {showBlocks && screens.length > 0 && (
        <InlineList title={term ? "Blocks" : "Example screens"}>
          {screens.map(({ name, title, description }) => {
            const Icon = blockIcons[name];
            return (
              <InlineListItem
                key={name}
                onPress={() => router.push(`/blocks/${name}`)}
              >
                <InlineListItemAddon align="inline-start">
                  <InlineListItemAddonIcon>
                    <Icon />
                  </InlineListItemAddonIcon>
                </InlineListItemAddon>
                <InlineListItemTitle>{title}</InlineListItemTitle>
                <InlineListItemDescription>
                  {description}
                </InlineListItemDescription>
                <InlineListItemAddon align="inline-end">
                  <InlineListItemAddonIcon>
                    <ChevronRightIcon />
                  </InlineListItemAddonIcon>
                </InlineListItemAddon>
              </InlineListItem>
            );
          })}
        </InlineList>
      )}
      {showComponents
        ? results.map(({ group, names }) => (
            <InlineList key={group} title={group}>
              {names.map((name) => (
                <InlineListItem
                  key={name}
                  onPress={() => router.push(`/components/${name}`)}
                >
                  <InlineListItemTitle>
                    {componentTitle(name)}
                  </InlineListItemTitle>
                  <InlineListItemAddon align="inline-end">
                    <InlineListItemAddonIcon>
                      <ChevronRightIcon />
                    </InlineListItemAddonIcon>
                  </InlineListItemAddon>
                </InlineListItem>
              ))}
            </InlineList>
          ))
        : null}
      {!(screens.length || results.length) && (
        <Stack className="items-center py-10" gap="sm">
          <Text className="font-semibold">No matches for “{query.trim()}”</Text>
          <Button onPress={() => setQuery("")} variant="link">
            <ButtonText>Clear search</ButtonText>
          </Button>
        </Stack>
      )}
    </ScreenScrollView>
  );
}
