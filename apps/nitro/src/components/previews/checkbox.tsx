import { useState } from "react";
import { CheckboxInput } from "@/components/ui/checkbox";
import { Stack } from "@/components/ui/stack";

export function CheckboxPreview() {
  const [terms, setTerms] = useState(true);
  const [updates, setUpdates] = useState(false);

  return (
    <Stack gap="sm">
      <CheckboxInput checked={terms} onPress={() => setTerms((prev) => !prev)}>
        Accept terms and conditions
      </CheckboxInput>

      <CheckboxInput
        checked={updates}
        onPress={() => setUpdates((prev) => !prev)}
      >
        Send me product updates
      </CheckboxInput>

      <CheckboxInput checked={false} invalid onPress={() => undefined}>
        Required field (invalid)
      </CheckboxInput>

      <CheckboxInput checked disabled>
        Disabled option
      </CheckboxInput>
    </Stack>
  );
}
