import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyMediaIcon,
  EmptyTitle,
} from "@/components/ui/empty";
import { MailIcon, PlusIcon } from "@/components/ui/icons";

export function EmptyPreview() {
  return (
    <Empty className="bg-card border-border border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <EmptyMediaIcon>
            <MailIcon />
          </EmptyMediaIcon>
        </EmptyMedia>
        <EmptyTitle>No messages yet</EmptyTitle>
        <EmptyDescription>
          When someone sends you a message, it will appear here.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onPress={() => undefined} size="sm">
          <ButtonIcon>
            <PlusIcon />
          </ButtonIcon>
          <ButtonText>New Message</ButtonText>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
