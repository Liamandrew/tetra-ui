import { useState } from "react";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { ChevronRightIcon, PlusIcon, TrashIcon } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";

export function ButtonPreview() {
  const [busy, setBusy] = useState(false);

  const handleBusyPress = () => {
    setBusy(true);
    setTimeout(() => setBusy(false), 1200);
  };

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Label>Variants</Label>
        <Button onPress={() => undefined}>
          <ButtonText>Default</ButtonText>
        </Button>
        <Button onPress={() => undefined} variant="secondary">
          <ButtonText>Secondary</ButtonText>
        </Button>
        <Button onPress={() => undefined} variant="outline">
          <ButtonText>Outline</ButtonText>
        </Button>
        <Button onPress={() => undefined} variant="ghost">
          <ButtonText>Ghost</ButtonText>
        </Button>
        <Button onPress={() => undefined} variant="destructive">
          <ButtonIcon>
            <TrashIcon />
          </ButtonIcon>
          <ButtonText>Delete</ButtonText>
        </Button>
        <Button onPress={() => undefined} variant="link">
          <ButtonText>Link Button</ButtonText>
        </Button>
      </Stack>

      <Stack gap="sm">
        <Label>Icons & States</Label>
        <Button busy={busy} onPress={handleBusyPress}>
          <ButtonText>Tap for Native Spinner</ButtonText>
          <ButtonIcon>
            <ChevronRightIcon />
          </ButtonIcon>
        </Button>
        <Stack direction="row" gap="sm">
          <Button onPress={() => undefined} size="icon-sm" variant="outline">
            <ButtonIcon>
              <PlusIcon />
            </ButtonIcon>
          </Button>
          <Button onPress={() => undefined} size="icon" variant="outline">
            <ButtonIcon>
              <PlusIcon />
            </ButtonIcon>
          </Button>
          <Button
            disabled
            onPress={() => undefined}
            size="sm"
            variant="secondary"
          >
            <ButtonText>Disabled</ButtonText>
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
