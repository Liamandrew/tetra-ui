import { useState } from "react";
import { Button, ButtonText } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyMediaIcon,
  EmptyTitle,
} from "@/components/ui/empty";
import { CheckIcon } from "@/components/ui/icons";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function EmptyPreview() {
  const [unread, setUnread] = useState(false);
  return unread ? (
    <Stack className="w-full" gap="md">
      <Text className="font-semibold">Maya Chen</Text>
      <Text>See you at the picnic on Saturday!</Text>
      <Button onPress={() => setUnread(false)}>
        <ButtonText>Mark as read</ButtonText>
      </Button>
    </Stack>
  ) : (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <EmptyMediaIcon>
            <CheckIcon />
          </EmptyMediaIcon>
        </EmptyMedia>
        <EmptyTitle>All caught up</EmptyTitle>
        <EmptyDescription>New messages will appear here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onPress={() => setUnread(true)} size="sm" variant="outline">
          <ButtonText>Show sample message</ButtonText>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
