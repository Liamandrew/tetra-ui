import { useState } from "react";
import {
  Button,
  ButtonIcon,
  type ButtonProps,
  ButtonText,
} from "@/components/ui/button";
import {
  ArchiveIcon,
  CheckIcon,
  MailIcon,
  PinIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function ButtonPreview({
  busy,
  disabled,
}: Pick<ButtonProps, "busy" | "disabled">) {
  const [action, setAction] = useState("Inbox");
  const [pinned, setPinned] = useState(false);
  const state = { busy, disabled };
  return (
    <Stack className="w-full max-w-sm" gap="md">
      <Stack className="items-center justify-between" direction="row">
        <Stack gap="xs">
          <Text className="text-lg font-semibold">Design review</Text>
          <Text
            accessibilityLiveRegion="polite"
            className="text-muted-foreground text-sm"
          >
            {action}
            {pinned ? " · Pinned" : ""}
          </Text>
        </Stack>
        <Button
          {...state}
          accessibilityLabel={pinned ? "Unpin message" : "Pin message"}
          accessibilityState={{ selected: pinned }}
          onPress={() => setPinned(!pinned)}
          size="icon"
          variant={pinned ? "default" : "outline"}
        >
          <ButtonIcon>
            <PinIcon />
          </ButtonIcon>
        </Button>
      </Stack>
      <Button {...state} onPress={() => setAction("Read")}>
        <ButtonIcon>
          <CheckIcon />
        </ButtonIcon>
        <ButtonText>Mark as read</ButtonText>
      </Button>
      <Stack direction="row" gap="sm">
        <Button
          {...state}
          className="flex-1"
          onPress={() => setAction("Unread")}
          variant="secondary"
        >
          <ButtonIcon>
            <MailIcon />
          </ButtonIcon>
          <ButtonText>Unread</ButtonText>
        </Button>
        <Button
          {...state}
          className="flex-1"
          onPress={() => setAction("Archived")}
          variant="outline"
        >
          <ButtonIcon>
            <ArchiveIcon />
          </ButtonIcon>
          <ButtonText>Archive</ButtonText>
        </Button>
      </Stack>
      <Button
        {...state}
        onPress={() => setAction("Deleted")}
        variant="destructive"
      >
        <ButtonIcon>
          <TrashIcon />
        </ButtonIcon>
        <ButtonText>Delete message</ButtonText>
      </Button>
      <Button
        {...state}
        onPress={() => {
          setAction("Inbox");
          setPinned(false);
        }}
        variant="ghost"
      >
        <ButtonText>Reset</ButtonText>
      </Button>
    </Stack>
  );
}
