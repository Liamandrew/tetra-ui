import { useState } from "react";
import { Stack } from "@/components/ui/stack";
import { Switch } from "@/components/ui/switch";
import { Text } from "@/components/ui/text";

export function SwitchPreview() {
  const [notifications, setNotifications] = useState(true);
  const [marketing, setMarketing] = useState(false);

  return (
    <Stack gap="md">
      <Stack className="items-center justify-between" direction="row" gap="md">
        <Stack className="flex-1" gap="xs">
          <Text className="font-medium">Push Notifications</Text>
          <Text className="text-muted-foreground text-xs">
            Native UISwitch with iOS 26 Liquid Glass
          </Text>
        </Stack>
        <Switch onValueChange={setNotifications} value={notifications} />
      </Stack>

      <Stack className="items-center justify-between" direction="row" gap="md">
        <Stack className="flex-1" gap="xs">
          <Text className="font-medium">Marketing Emails</Text>
          <Text className="text-muted-foreground text-xs">
            Occasional product updates
          </Text>
        </Stack>
        <Switch onValueChange={setMarketing} value={marketing} />
      </Stack>

      <Stack className="items-center justify-between" direction="row" gap="md">
        <Text className="text-muted-foreground font-medium">Disabled</Text>
        <Switch disabled value />
      </Stack>
    </Stack>
  );
}
