import { useState } from "react";
import { InputGroup } from "@/components/ui/input";
import { Radio } from "@/components/ui/radio";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const OPTIONS = [
  { id: "light", label: "Light appearance" },
  { id: "dark", label: "Dark appearance" },
  { id: "system", label: "Match system" },
] as const;

export function RadioPreview() {
  const [selected, setSelected] = useState<string>("system");

  return (
    <Stack gap="sm">
      {OPTIONS.map((option) => (
        <InputGroup key={option.id} onPress={() => setSelected(option.id)}>
          <Radio checked={selected === option.id} />
          <Text className="text-foreground text-base">{option.label}</Text>
        </InputGroup>
      ))}
    </Stack>
  );
}
