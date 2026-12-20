import {
  BellIcon,
  ChevronRightIcon,
  ShieldIcon,
  TrashIcon,
} from "@/components/ui/icons";
import {
  InlineList,
  InlineListItem,
  InlineListItemAddon,
  InlineListItemAddonIcon,
  InlineListItemDescription,
  InlineListItemTitle,
} from "@/components/ui/inline-list";
import { Stack } from "@/components/ui/stack";

export function InlineListPreview() {
  return (
    <Stack gap="lg">
      <InlineList title="Preferences">
        <InlineListItem onPress={() => undefined}>
          <InlineListItemAddon align="inline-start">
            <InlineListItemAddonIcon>
              <BellIcon />
            </InlineListItemAddonIcon>
          </InlineListItemAddon>
          <InlineListItemTitle>Notifications</InlineListItemTitle>
          <InlineListItemDescription>
            Push, email, and quiet hours
          </InlineListItemDescription>
          <InlineListItemAddon align="inline-end">
            <InlineListItemAddonIcon>
              <ChevronRightIcon />
            </InlineListItemAddonIcon>
          </InlineListItemAddon>
        </InlineListItem>

        <InlineListItem onPress={() => undefined}>
          <InlineListItemAddon align="inline-start">
            <InlineListItemAddonIcon>
              <ShieldIcon />
            </InlineListItemAddonIcon>
          </InlineListItemAddon>
          <InlineListItemTitle>Privacy & Security</InlineListItemTitle>
          <InlineListItemAddon align="inline-end">
            <InlineListItemAddonIcon>
              <ChevronRightIcon />
            </InlineListItemAddonIcon>
          </InlineListItemAddon>
        </InlineListItem>
      </InlineList>

      <InlineList title="Danger zone">
        <InlineListItem onPress={() => undefined} variant="destructive">
          <InlineListItemAddon align="inline-start">
            <InlineListItemAddonIcon>
              <TrashIcon />
            </InlineListItemAddonIcon>
          </InlineListItemAddon>
          <InlineListItemTitle>Delete Account</InlineListItemTitle>
        </InlineListItem>
      </InlineList>
    </Stack>
  );
}
