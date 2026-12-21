import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";
import { TextareaInput } from "@/components/ui/textarea-input";

export function TextareaInputPreview() {
  const [bio, setBio] = useState("");

  return (
    <Stack gap="md">
      <Stack gap="xs">
        <Label>Bio</Label>
        <TextareaInput
          onChangeText={setBio}
          placeholder="Tell us a little bit about yourself..."
          value={bio}
        />
      </Stack>

      <Stack gap="xs">
        <Label>Invalid</Label>
        <TextareaInput invalid placeholder="This field has an error" />
      </Stack>
    </Stack>
  );
}
