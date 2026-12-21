import { useState } from "react";
import { ActionInput } from "@/components/ui/action-input";
import { CalendarPlusIcon } from "@/components/ui/icons";
import { InputAddon, InputAddonIcon } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";

const OPTIONS = ["Tomorrow, 9:00 AM", "Friday, 2:30 PM", "Monday, 11:00 AM"];

export function ActionInputPreview() {
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const cycleSelection = () => {
    setSelectedIndex((prev) => (prev + 1) % OPTIONS.length);
  };

  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Label>Tap to cycle value</Label>
        <ActionInput
          onPress={cycleSelection}
          placeholder="Select a time slot"
          value={selectedIndex >= 0 ? OPTIONS[selectedIndex] : undefined}
        >
          <InputAddon align="inline-start">
            <InputAddonIcon>
              <CalendarPlusIcon />
            </InputAddonIcon>
          </InputAddon>
        </ActionInput>
      </Stack>

      <Stack gap="xs">
        <Label>Disabled</Label>
        <ActionInput disabled placeholder="Unavailable" />
      </Stack>
    </Stack>
  );
}
